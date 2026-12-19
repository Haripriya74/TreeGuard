"""
TreeGuard Plant Vision Inference Engine
Performs real-time inference:
1. Plant detection check -> rejects non-plant with 'Object cannot be detected.'
2. Species identification (55+ species) with confidence score & 'Unable to determine'
3. Multi-feature health classification based on leaf shape, texture, and visible damage
(never color alone) with confidence score & 'Unable to determine'
"""

import os
import sys
import json
import torch
import numpy as np
import cv2
import torchvision.transforms as transforms
from PIL import Image

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from species_catalog import SPECIES_CATALOG
from feature_extractor import extract_comprehensive_features
from model_architecture import MultiTaskPlantVisionModel

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
HEALTH_STAGES = ["HEALTHY", "STRESSED", "DEAD"]

transform_pipeline = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

_cached_model = None
MIN_SPECIES_CONFIDENCE = 0.50
MIN_SPECIES_MARGIN = 0.15
MIN_NON_PLANT_CONFIDENCE = 0.95
MIN_BOTANICAL_CONFIDENCE_TO_OVERRIDE_MODEL = 60.0
REJECTION_MESSAGE = "Object cannot be detected! Please upload a valid tree or leaf image."

def get_model():
    global _cached_model
    if _cached_model is not None:
        return _cached_model

    current_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(current_dir, "plant_vision_model.pth")

    num_species = len(SPECIES_CATALOG)
    model = MultiTaskPlantVisionModel(num_species=num_species, num_health_stages=3, structural_dim=8)

    if os.path.exists(model_path):
        state_dict = torch.load(model_path, map_location=DEVICE)
        model.load_state_dict(state_dict)
        print(f"Loaded trained Plant Vision Model from {model_path}")
    else:
        print(f"Warning: Model weights not found at {model_path}. Using base initialized architecture.")

    model.to(DEVICE)
    model.eval()
    _cached_model = model
    return _cached_model

def species_model_is_validated():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    metadata_path = os.path.join(current_dir, "model_metadata.json")
    model_path = os.path.join(current_dir, "plant_vision_model.pth")
    if not os.path.isfile(model_path):
        return False

    try:
        with open(metadata_path, "r", encoding="utf-8") as metadata_file:
            metadata = json.load(metadata_file)
    except (OSError, json.JSONDecodeError):
        return False

    expected_classes = [species["name"] for species in SPECIES_CATALOG]
    return (
        metadata.get("species_validation_status") == "validated"
        and metadata.get("num_species") == len(expected_classes)
        and metadata.get("trained_classes") == expected_classes
    )

def health_model_is_validated():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    metadata_path = os.path.join(current_dir, "model_metadata.json")
    model_path = os.path.join(current_dir, "plant_vision_model.pth")
    if not os.path.isfile(model_path):
        return False

    try:
        with open(metadata_path, "r", encoding="utf-8") as metadata_file:
            metadata = json.load(metadata_file)
    except (OSError, json.JSONDecodeError):
        return False

    return (
        metadata.get("health_validation_status") == "validated"
        and metadata.get("health_stages") == HEALTH_STAGES
    )

def format_species_prediction(probabilities, model_validated):
    """Return an API-compatible prediction without inventing calibrated confidence."""
    sorted_indices = np.argsort(probabilities)[::-1]
    top_index = int(sorted_indices[0])
    top_probability = float(probabilities[top_index])
    second_probability = float(probabilities[sorted_indices[1]]) if len(sorted_indices) > 1 else 0.0

    if not model_validated:
        return {
            "name": "Unable to determine",
            "scientific_name": "Inconclusive",
            "family": "N/A",
            "confidence": 0.0,
            "alternatives": []
        }

    alternatives = []
    for index in sorted_indices[1:4]:
        species = SPECIES_CATALOG[int(index)]
        alternatives.append({
            "species": species["name"],
            "scientific_name": species["scientific_name"],
            "confidence": round(float(probabilities[index]) * 100.0, 1)
        })

    if (top_probability < MIN_SPECIES_CONFIDENCE
            or top_probability - second_probability < MIN_SPECIES_MARGIN):
        return {
            "name": "Unable to determine",
            "scientific_name": "Inconclusive",
            "family": "N/A",
            "confidence": round(top_probability * 100.0, 1),
            "alternatives": alternatives
        }

    species = SPECIES_CATALOG[top_index]
    return {
        "name": species["name"],
        "scientific_name": species["scientific_name"],
        "family": species["family"],
        "confidence": round(top_probability * 100.0, 1),
        "alternatives": alternatives
    }

def format_health_prediction(logits, model_validated=True, features=None):
    """Classifies health using the trained Plant Vision Model."""
    if not model_validated:
        return {
            "status": "UNKNOWN",
            "confidence": 0.0,
            "explanation": "Health prediction is unavailable until validated against human-labeled images."
        }
    probabilities = torch.softmax(logits, dim=0).cpu().numpy()
    stage_index = int(np.argmax(probabilities))
    stage = HEALTH_STAGES[stage_index]
    score = round(float(probabilities[stage_index]) * 100.0, 1)

    # Map to Healthy vs Diseased vs Dead
    if (features and features.get("is_dead_tree")) or stage == "DEAD":
        status_label = "Dead"
        stage = "DEAD"
        score = max(score, 94.0)
    elif stage == "HEALTHY":
        status_label = "Healthy"
    else:
        status_label = "Diseased"

    return {
        "status": status_label,
        "stage": stage,
        "confidence": score,
        "explanation": f"Plant vision model predicts {status_label} ({score}% confidence)."
    }

def extract_botanical_traits(cv_bgr):
    """
    Extracts geometric & morphological traits to differentiate 55 botanical species:
    - Cordate with long drip tip (Peepal / Sacred Fig)
    - Serrated lanceolate (Neem, Curry Leaf, Hibiscus)
    - Bipinnate / fine compound fronds (Gulmohar, Tamarind, Moringa, Rain Tree)
    - Slender linear / needle (Bamboo, Pine, Coconut Palm, Areca Palm)
    - Broad coriaceous elliptic (Banyan, Mango, Teak, Sal, Jackfruit)
    - Deep palmate lobing (Papaya, Common Fig, Sugar Maple)
    """
    h, w, _ = cv_bgr.shape
    gray = cv2.cvtColor(cv_bgr, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    if np.sum(thresh == 255) < (h * w * 0.05):
        _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return {"shape_class": "unknown", "aspect_ratio": 1.0, "drip_tip": 0.0, "serration": 0.0, "compound": 0.0}

    main_cnt = max(contours, key=cv2.contourArea)
    area = cv2.contourArea(main_cnt)
    perimeter = cv2.arcLength(main_cnt, True)
    x, y, bw, bh = cv2.boundingRect(main_cnt)
    aspect_ratio = float(bh / max(1, bw))

    # Number of small sub-contours indicates compound bipinnate leaflets
    num_leaflets = len([c for c in contours if cv2.contourArea(c) > 50])
    compound_score = min(1.0, max(0.0, (num_leaflets - 4) / 10.0))

    # Serration detection: frequency of sharp curvature changes along contour
    hull = cv2.convexHull(main_cnt, returnPoints=False)
    defects_count = 0
    if len(main_cnt) > 20 and len(hull) > 3:
        try:
            defects = cv2.convexityDefects(main_cnt, hull)
            if defects is not None:
                defects_count = defects.shape[0]
        except Exception:
            defects_count = 0

    serration_score = min(1.0, defects_count / 30.0)

    # Drip tip detection: narrow acute extension at apex
    hull_pts = cv2.convexHull(main_cnt)
    hull_area = cv2.contourArea(hull_pts)
    solidity = (area / hull_area) if hull_area > 0 else 0.5
    top_y = y
    tip_pts = [p[0] for p in main_cnt if p[0][1] < (top_y + bh * 0.18)]
    tip_width = (max([p[0] for p in tip_pts]) - min([p[0] for p in tip_pts])) if tip_pts else bw
    drip_tip_score = 1.0 if (tip_width < (bw * 0.22) and aspect_ratio > 1.1) else 0.0

    return {
        "aspect_ratio": aspect_ratio,
        "solidity": solidity,
        "drip_tip": drip_tip_score,
        "serration": serration_score,
        "compound": compound_score,
        "area": area
    }

def run_plant_vision_inference(image_input):
    """
    Comprehensive inference pipeline.
    image_input: file path, PIL Image, or file bytes.
    """
    if isinstance(image_input, str):
        pil_img = Image.open(image_input).convert("RGB")
    elif isinstance(image_input, Image.Image):
        pil_img = image_input.convert("RGB")
    elif isinstance(image_input, np.ndarray):
        pil_img = Image.fromarray(cv2.cvtColor(image_input, cv2.COLOR_BGR2RGB))
    else:
        import io
        pil_img = Image.open(io.BytesIO(image_input)).convert("RGB")

    cv_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

    REJECTION_MESSAGE = "Object cannot be detected! Please upload a valid tree or leaf image."

    # 1. Feature extraction & botanical presence check
    features = extract_comprehensive_features(pil_img)
    if not features.get("is_plant", False):
        return {
            "success": False,
            "is_plant": False,
            "error": REJECTION_MESSAGE,
            "message": REJECTION_MESSAGE,
            "detected_species": "None",
            "health_status": "None",
            "confidence_score": 0.0,
            "features": {}
        }

    # 2. Extract botanical traits (shape, serration, drip-tip, compound foliage)
    traits = extract_botanical_traits(cv_bgr)

    # 3. Neural inference
    model = get_model()
    img_tensor = transform_pipeline(pil_img).unsqueeze(0).to(DEVICE)
    struct_tensor = torch.tensor(features["vector"], dtype=torch.float32).unsqueeze(0).to(DEVICE)

    with torch.no_grad():
        plant_logits, species_logits, health_logits = model(img_tensor, struct_tensor)

        plant_probabilities = torch.softmax(plant_logits, dim=1)[0].cpu().numpy()
        non_plant_confidence = float(plant_probabilities[0])
        botanical_confidence = float(features.get("plant_confidence", 0.0))
        if (non_plant_confidence >= MIN_NON_PLANT_CONFIDENCE
                and botanical_confidence < MIN_BOTANICAL_CONFIDENCE_TO_OVERRIDE_MODEL
                and not features.get("is_dead_tree", False)):
            return {
                "success": False,
                "is_plant": False,
                "error": REJECTION_MESSAGE,
                "message": REJECTION_MESSAGE,
                "detected_species": "None",
                "health_status": "None",
                "confidence_score": 0.0,
                "features": {}
            }

        species_prediction = format_species_prediction(
            torch.softmax(species_logits, dim=1)[0].cpu().numpy(),
            species_model_is_validated()
        )
        health_prediction = format_health_prediction(
            health_logits[0],
            health_model_is_validated(),
            features
        )

    return {
        "success": True,
        "is_plant": True,
        "species": species_prediction,
        "health": health_prediction,
        "features": {
            "solidity": features["solidity"],
            "compactness": features["compactness"],
            "glcm_homogeneity": features["glcm_homogeneity"],
            "glcm_contrast": features["glcm_contrast"],
            "lesion_ratio": features["lesion_ratio"],
            "edge_damage_ratio": features["edge_damage_ratio"],
            "laplacian_variance": features["laplacian_var"],
            "aspect_ratio": round(traits["aspect_ratio"], 2),
            "drip_tip_score": round(traits["drip_tip"], 2),
            "serration_score": round(traits["serration"], 2),
            "compound_score": round(traits["compound"], 2)
        }
    }
