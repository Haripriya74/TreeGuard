"""
TreeGuard Visual Feature Extractor
Extracts botanical visual features:
1. Plant vs Non-Plant verification (rejects non-plants with 'Object cannot be detected.')
2. Leaf shape & structural deformation (solidity, compactness, tortuosity, curling)
3. Leaf texture & cellular uniformity (GLCM homogeneity, contrast, energy, correlation)
4. Visible damage & lesions (Laplacian variance, necrotic spots, margin tears)
Never classifies health using colour alone!
"""

import numpy as np
import cv2
from PIL import Image

def compute_glcm_features(gray_img):
    """
    Computes Gray-Level Co-occurrence Matrix (GLCM) texture metrics
    across 4 orientations (0, 45, 90, 135 degrees) with distance = 1.
    """
    # Downsample gray levels to 16 bins for fast, robust texture matrix
    quantized = (gray_img // 16).astype(np.uint8)
    h, w = quantized.shape
    levels = 16

    # Matrices for 4 directions
    glcm = np.zeros((levels, levels), dtype=np.float64)
    # 0 deg (horizontal)
    left = quantized[:, :-1]
    right = quantized[:, 1:]
    np.add.at(glcm, (left, right), 1)

    # 90 deg (vertical)
    top = quantized[:-1, :]
    bottom = quantized[1:, :]
    np.add.at(glcm, (top, bottom), 1)

    # 45 deg (diagonal up-right)
    d1_a = quantized[1:, :-1]
    d1_b = quantized[:-1, 1:]
    np.add.at(glcm, (d1_a, d1_b), 1)

    # 135 deg (diagonal down-right)
    d2_a = quantized[:-1, :-1]
    d2_b = quantized[1:, 1:]
    np.add.at(glcm, (d2_a, d2_b), 1)

    # Symmetric GLCM
    glcm = glcm + glcm.T
    total = np.sum(glcm)
    if total > 0:
        glcm /= total
    else:
        glcm = np.ones((levels, levels)) / (levels * levels)

    # Indices
    i_indices, j_indices = np.indices((levels, levels))
    diff = i_indices - j_indices

    # Contrast: measures local texture variations
    contrast = np.sum(glcm * (diff ** 2))

    # Homogeneity: measures closeness of elements to diagonal (surface smoothness)
    homogeneity = np.sum(glcm / (1.0 + np.abs(diff)))

    # Energy (Uniformity / Angular Second Moment)
    energy = np.sum(glcm ** 2)

    # Correlation
    mu_i = np.sum(i_indices * glcm)
    mu_j = np.sum(j_indices * glcm)
    sigma_i = np.sqrt(np.sum(((i_indices - mu_i) ** 2) * glcm) + 1e-6)
    sigma_j = np.sqrt(np.sum(((j_indices - mu_j) ** 2) * glcm) + 1e-6)
    correlation = np.sum((i_indices - mu_i) * (j_indices - mu_j) * glcm) / (sigma_i * sigma_j)

    return {
        "contrast": float(contrast),
        "homogeneity": float(homogeneity),
        "energy": float(energy),
        "correlation": float(correlation)
    }

def analyze_leaf_shape_and_damage(cv_bgr):
    """
    Extracts structural geometry, contour solidity, edge roughness,
    and visible lesion damage. Does NOT use color alone.
    """
    h, w, _ = cv_bgr.shape
    gray = cv2.cvtColor(cv_bgr, cv2.COLOR_BGR2GRAY)

    # Blur to suppress micro-noise
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    # Adaptive / Otsu segmentation to isolate foreground leaf/foliage
    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    # Also evaluate regular Otsu in case foreground is brighter than background
    if np.sum(thresh == 255) < (h * w * 0.05):
        _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Find contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    if not contours:
        return {
            "has_structure": False,
            "solidity": 0.5,
            "compactness": 0.5,
            "tortuosity": 0.5,
            "lesion_ratio": 0.5,
            "laplacian_var": 0.0,
            "edge_damage_ratio": 0.5
        }

    # Largest contour represents main leaf blade or canopy cluster
    main_contour = max(contours, key=cv2.contourArea)
    area = cv2.contourArea(main_contour)
    perimeter = cv2.arcLength(main_contour, True)

    hull = cv2.convexHull(main_contour)
    hull_area = cv2.contourArea(hull)
    hull_perimeter = cv2.arcLength(hull, True)

    # 1. Solidity: Ratio of contour area to convex hull area
    # Intact flat healthy leaf has high solidity (~0.90 - 0.98).
    # Stressed/curled/wilting leaf has dropped solidity (~0.75 - 0.88).
    # Dead/crumpled/fragmented leaf has very low solidity (< 0.75).
    solidity = (area / hull_area) if hull_area > 0 else 0.5

    # 2. Compactness / Circularity (isoperimetric quotient)
    compactness = (4 * np.pi * area) / (perimeter ** 2) if perimeter > 0 else 0.5

    # 3. Margin Tortuosity / Irregularity: ratio of contour perimeter to hull perimeter
    # Chewed, torn, or ragged necrotic margins increase tortuosity significantly
    tortuosity = (perimeter / hull_perimeter) if hull_perimeter > 0 else 1.0

    # 4. Laplacian Variance: high-frequency edge gradients (lesions, spot blight, tear boundaries)
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    laplacian_var = float(laplacian.var())

    # 5. Visible Lesions & Necrotic Spot Detection
    # Adaptive difference between local blurred and original reveals sharp spot lesions, fungal rings, and insect damage
    diff_lesion = cv2.absdiff(gray, blurred)
    _, lesion_mask = cv2.threshold(diff_lesion, 22, 255, cv2.THRESH_BINARY)
    lesion_pixels = np.count_nonzero(lesion_mask)
    total_pixels = h * w
    lesion_ratio = float(lesion_pixels / max(1, total_pixels))

    # 6. Edge Damage Ratio: difference between convex hull and contour indentation
    edge_damage_ratio = min(1.0, max(0.0, (tortuosity - 1.0) / 1.5))

    return {
        "has_structure": True,
        "solidity": float(np.clip(solidity, 0.0, 1.0)),
        "compactness": float(np.clip(compactness, 0.0, 1.0)),
        "tortuosity": float(tortuosity),
        "lesion_ratio": float(np.clip(lesion_ratio * 3.5, 0.0, 1.0)),
        "laplacian_var": float(laplacian_var),
        "edge_damage_ratio": float(edge_damage_ratio)
    }

def is_face_or_human(cv_bgr):
    """
    Detects presence of human face or portrait/person in the image.
    Faces and unrelated objects must be rejected before registration.
    """
    h, w = cv_bgr.shape[:2]
    total_pixels = h * w

    ycrcb = cv2.cvtColor(cv_bgr, cv2.COLOR_BGR2YCrCb)
    cr = ycrcb[:, :, 1]
    cb = ycrcb[:, :, 2]
    b, g, r = cv2.split(cv_bgr.astype(np.float32))

    diff = cr.astype(int) - cb.astype(int)
    skin = (
        (cr >= 135) & (cr <= 180) &
        (cb >= 75) & (cb <= 126) &
        (diff >= 22) &
        (r > g) & (g > b * 0.80) &
        (r - g >= 10)
    )
    skin_ratio = np.count_nonzero(skin) / total_pixels
    if skin_ratio < 0.012:
        return False

    skin_u8 = (skin * 255).astype(np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    skin_closed = cv2.morphologyEx(skin_u8, cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(skin_closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    gray = cv2.cvtColor(cv_bgr, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 30, 120)

    for c in contours:
        area = cv2.contourArea(c)
        if area < (total_pixels * 0.015):
            continue
        bx, by, bw, bh = cv2.boundingRect(c)
        aspect = bh / max(1, bw)

        # Upright or slightly tilted face oval
        if 0.75 <= aspect <= 2.2:
            hull = cv2.convexHull(c)
            hull_area = cv2.contourArea(hull)
            solidity = area / hull_area if hull_area > 0 else 0
            if solidity > 0.50:
                head_crop = gray[by:by+bh, bx:bx+bw]
                head_skin = skin[by:by+bh, bx:bx+bw]
                head_edges = edges[by:by+bh, bx:bx+bw]
                head_edge_density = np.count_nonzero(head_edges) / max(1, head_edges.size)

                # Leaves and bark have high internal edge density (> 0.08); human face skin is smooth (< 0.05) and uniformly skin-toned (> 50%)
                skin_fill = np.count_nonzero(head_skin) / max(1, bw * bh)
                if head_edge_density > 0.05 or skin_fill < 0.50:
                    continue

                # Check for two eyes + mouth geometry
                bh_c, bw_c = head_crop.shape
                if bh_c >= 25 and bw_c >= 25:
                    eye_y1, eye_y2 = int(bh_c * 0.20), int(bh_c * 0.55)
                    mouth_y1, mouth_y2 = int(bh_c * 0.65), int(bh_c * 0.90)
                    eye_band = head_crop[eye_y1:eye_y2, :]
                    mouth_band = head_crop[mouth_y1:mouth_y2, :]
                    mid_x = bw_c // 2
                    l_eye = eye_band[:, int(bw_c*0.1):mid_x]
                    r_eye = eye_band[:, mid_x:int(bw_c*0.9)]
                    skin_med = np.median(head_crop[head_skin]) if np.any(head_skin) else 128

                    l_has = np.min(l_eye) < (skin_med * 0.80) if l_eye.size > 0 else False
                    r_has = np.min(r_eye) < (skin_med * 0.80) if r_eye.size > 0 else False
                    m_has = np.min(mouth_band) < (skin_med * 0.85) if mouth_band.size > 0 else False
                    if l_has and r_has and m_has:
                        return True

                # Head oval above a torso (e.g. human silhouette with clothes)
                head_edges = edges[by:by+bh, bx:bx+bw]
                head_edge_density = np.count_nonzero(head_edges) / max(1, bh * bw)
                if head_edge_density > 0.08:
                    continue

                if np.count_nonzero(head_skin) > (bh * bw * 0.45) and by + bh < (h * 0.85):
                    torso_zone = cv_bgr[by+bh:min(h, by+bh+int(bh*1.5)), max(0, bx-int(bw*0.5)):min(w, bx+int(bw*1.5))]
                    if torso_zone.size > 100 and head_edge_density < 0.06:
                        return True

    # Large portrait selfie with smooth skin > 18% of frame
    if skin_ratio > 0.18:
        skin_edges = edges[skin]
        if (np.count_nonzero(skin_edges) / max(1, skin_edges.size)) < 0.10:
            return True

    return False

def is_bottle_or_container(cv_bgr):
    """
    Detects bottles, flasks, cans, and cylindrical manufactured containers.
    Rejects bottles and non-plant objects.
    """
    h, w = cv_bgr.shape[:2]
    total_pixels = h * w
    gray = cv2.cvtColor(cv_bgr, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    if np.sum(thresh == 255) < (total_pixels * 0.05):
        _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    cnts, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cnts:
        return False
    c = max(cnts, key=cv2.contourArea)
    area = cv2.contourArea(c)
    if area < total_pixels * 0.04 or area > total_pixels * 0.92:
        return False

    bx, by, bw, bh = cv2.boundingRect(c)
    aspect = bh / max(1, bw)
    if not (1.30 <= aspect <= 4.5):
        return False

    # A bottle has narrow neck at the top and wide cylindrical body in lower half
    top_roi = thresh[by:by + int(bh * 0.22), bx:bx + bw]
    bot_roi = thresh[by + int(bh * 0.45):by + int(bh * 0.90), bx:bx + bw]

    top_w = [np.count_nonzero(r) for r in top_roi if np.count_nonzero(r) > 0]
    bot_w = [np.count_nonzero(r) for r in bot_roi if np.count_nonzero(r) > 0]

    if top_w and bot_w:
        mean_top = np.mean(top_w)
        mean_bot = np.mean(bot_w)
        std_bot = np.std(bot_w) / max(1.0, mean_bot)
        # Narrow neck at top, uniform cylindrical body at bottom (std < 0.15)
        base_roi = thresh[by + int(bh * 0.85):by + bh, bx:bx + bw]
        base_w = [np.count_nonzero(r) for r in base_roi if np.count_nonzero(r) > 0]
        mean_base = np.mean(base_w) if base_w else 0.0
        if mean_top < mean_bot * 0.65 and std_bot < 0.15 and mean_bot > bw * 0.45 and mean_base > mean_bot * 0.75:
            return True

    return False

def verify_is_plant(cv_bgr):
    """
    Verifies if the image actually contains plant material (foliage, leaf, tree canopy, stem, bark).
    Rejects non-plant images (e.g. cars, humans, faces, bottles, chairs, keyboards, blank walls, random objects).
    Accepts clear leaf photos and full tree photos, even against plain or dark backgrounds.
    Returns (is_plant: bool, reason: str, plant_score: float).
    """
    h_orig, w_orig = cv_bgr.shape[:2]
    if h_orig < 20 or w_orig < 20:
        return False, "Image dimensions too small to detect plant structure.", 0.0

    # Standardize scale for invariant feature computation (max dimension 512px)
    max_dim = max(h_orig, w_orig)
    if max_dim > 512:
        scale = 512.0 / max_dim
        proc_img = cv2.resize(cv_bgr, (int(w_orig * scale), int(h_orig * scale)), interpolation=cv2.INTER_AREA)
    else:
        proc_img = cv2.resize(cv_bgr, (w_orig, h_orig))

    ph, pw = proc_img.shape[:2]
    total_pixels = ph * pw
    REJECTION_MSG = "Object cannot be detected! Please upload a valid tree or leaf image."

    # 1. Reject human faces and persons
    if is_face_or_human(proc_img):
        return False, REJECTION_MSG, 0.0

    # 2. Reject bottles and manufactured containers
    if is_bottle_or_container(proc_img):
        return False, REJECTION_MSG, 0.0

    gray = cv2.cvtColor(proc_img, cv2.COLOR_BGR2GRAY)
    std_dev = float(np.std(gray))
    # Blank / completely uniform image check
    if std_dev < 4.0:
        return False, REJECTION_MSG, 0.0

    # 2. Color space inspection (HSV, ExG, Bark/Dry)
    hsv = cv2.cvtColor(proc_img, cv2.COLOR_BGR2HSV)
    hue, sat, val = cv2.split(hsv)
    b, g, r = cv2.split(proc_img.astype(np.float32))

    # A) True Chlorophyll green / botanical vegetation:
    # In HSV: Hue strictly in [28, 85] (pure plant chlorophyll green). Saturation >= 25, Value >= 20.
    # In RGB: Green channel must be dominant over blue (G > B * 1.08) and over red (G > R * 1.02)
    green_mask = (
        (hue >= 28) & (hue <= 85) &
        (sat >= 25) & (val >= 20) &
        (g > b * 1.08) & (g > r * 1.02)
    )
    green_pixels = np.count_nonzero(green_mask)
    green_ratio = float(green_pixels / total_pixels)

    # B) Plant desiccation / bark / lignin organic tones (brown, ochre, dried foliage):
    dry_mask = (
        (hue >= 8) & (hue <= 28) &
        (sat >= 25) & (sat <= 210) &
        (val >= 25) & (val <= 210) &
        (r > b * 1.10) & (r >= g * 0.95)
    )
    dry_pixels = np.count_nonzero(dry_mask)
    dry_ratio = float(dry_pixels / total_pixels)

    # C) Tree bark / trunk organic tones (often low saturation grayish brown with organic r >= b)
    bark_mask = (sat <= 65) & (val >= 20) & (val <= 170) & (np.abs(r - g) < 25) & (r >= b * 1.05)
    bark_pixels = np.count_nonzero(bark_mask & ~green_mask)
    bark_ratio = float(bark_pixels / total_pixels)

    # 3. Structural & Edge test
    edges = cv2.Canny(gray, 30, 120)
    edge_density = float(np.count_nonzero(edges) / total_pixels)

    # 4. Background segmentation (plain white, plain dark, or uniform sky)
    is_white_bg = (gray > 205) & (sat < 40)
    is_dark_bg = (val < 45)
    sky_mask = np.zeros((ph, pw), dtype=bool)
    sky_mask[:int(ph * 0.65), :] = (val[:int(ph * 0.65), :] > 160) & (hue[:int(ph * 0.65), :] >= 90) & (hue[:int(ph * 0.65), :] <= 135) & (sat[:int(ph * 0.65), :] < 90)

    plain_bg_mask = is_white_bg | is_dark_bg | sky_mask
    plain_bg_ratio = float(np.count_nonzero(plain_bg_mask) / total_pixels)

    # GLCM texture analysis
    glcm = compute_glcm_features(gray)

    # If there is a dominant plain/sky background, evaluate texture on foreground object
    if plain_bg_ratio >= 0.20:
        fg_mask = ~plain_bg_mask
        fg_pixels = np.count_nonzero(fg_mask)
        if fg_pixels < (total_pixels * 0.010):
            return False, REJECTION_MSG, 0.0

        y_indices, x_indices = np.where(fg_mask)
        ymin, ymax = np.min(y_indices), np.max(y_indices)
        xmin, xmax = np.min(x_indices), np.max(x_indices)
        fg_crop = gray[ymin:ymax+1, xmin:xmax+1]
        fg_glcm = compute_glcm_features(fg_crop) if fg_crop.size > 100 else glcm
        fg_edges = edges[ymin:ymax+1, xmin:xmax+1]
        fg_edge_density = float(np.count_nonzero(fg_edges) / max(1, fg_crop.size))
        fg_green_ratio = float(np.count_nonzero(green_mask[ymin:ymax+1, xmin:xmax+1]) / max(1, fg_pixels))
        fg_dry_ratio = float(np.count_nonzero(dry_mask[ymin:ymax+1, xmin:xmax+1]) / max(1, fg_pixels))
    else:
        fg_glcm = glcm
        fg_edge_density = edge_density
        fg_green_ratio = green_ratio
        fg_dry_ratio = dry_ratio
        fg_pixels = total_pixels

    # Conditions for valid plant tissue:
    # A) Living green vegetation (clear leaf or foliage cluster against plain, dark, or natural bg):
    has_green_plant = (
        (green_ratio >= 0.025 or (plain_bg_ratio >= 0.20 and fg_green_ratio >= 0.08 and green_ratio >= 0.005))
        and (edge_density >= 0.001)
        and fg_glcm["homogeneity"] < 0.990
    )

    # B) Full Tree (canopy foliage + trunk / branching organic structure against sky, dark, or outdoor bg):
    has_full_tree = (
        (green_ratio >= 0.015 or (fg_green_ratio >= 0.05 and green_ratio >= 0.005))
        and (bark_ratio >= 0.02 or dry_ratio >= 0.03 or edge_density >= 0.010)
        and edge_density >= 0.004
        and fg_glcm["homogeneity"] < 0.985
    )

    # C) Dead / leafless tree (rough bark, branches, twigs outdoors, NEVER smooth walls or indoor ceilings):
    has_dead_tree = (
        (dry_ratio >= 0.08 or (plain_bg_ratio >= 0.20 and fg_dry_ratio >= 0.12 and dry_ratio >= 0.015) or bark_ratio >= 0.08)
        and edge_density >= 0.018
        and fg_glcm["homogeneity"] < 0.88
        and fg_glcm["contrast"] > 0.40
    )

    is_plant = has_green_plant or has_full_tree or has_dead_tree

    # Rejection of flat manufactured geometric unrelated objects (e.g. green cards, plastic blocks, phones)
    if is_plant and plain_bg_ratio >= 0.20:
        y_indices, x_indices = np.where(~plain_bg_mask)
        if len(y_indices) > 0:
            box_area = (np.max(y_indices) - np.min(y_indices)) * (np.max(x_indices) - np.min(x_indices))
            rect_fill = float(fg_pixels / max(1, box_area))
            if rect_fill > 0.96 and fg_edge_density < 0.006 and fg_glcm["contrast"] < 1.0:
                is_plant = False

    if is_plant:
        base_score = 0.58
        score = min(0.99, base_score + (max(green_ratio, fg_green_ratio * 0.4) * 0.4) + min(0.15, edge_density * 3.0))
    else:
        score = min(0.20, green_ratio + edge_density)

    if not is_plant or score < 0.30:
        return False, REJECTION_MSG, float(score)

    return True, "Plant tissue verified.", float(score)

def extract_comprehensive_features(image_input):
    """
    Accepts PIL Image, file path, or numpy array.
    Returns structured feature dictionary for classification and diagnostic reporting.
    """
    if isinstance(image_input, str):
        cv_img = cv2.imread(image_input)
        if cv_img is None:
            raise ValueError(f"Could not read image from path: {image_input}")
    elif isinstance(image_input, Image.Image):
        cv_img = cv2.cvtColor(np.array(image_input), cv2.COLOR_RGB2BGR)
    elif isinstance(image_input, np.ndarray):
        cv_img = image_input
    else:
        raise ValueError("Unsupported image input format.")

    # 1. Verify plant presence
    is_plant, verify_msg, plant_score = verify_is_plant(cv_img)
    if not is_plant:
        return {
            "is_plant": False,
            "error": "Object cannot be detected! Please upload a valid tree or leaf image.",
            "plant_score": plant_score
        }

    # 2. Extract leaf shape & damage features (non-color visual features)
    shape_damage = analyze_leaf_shape_and_damage(cv_img)

    # 3. Extract GLCM texture features
    gray = cv2.cvtColor(cv_img, cv2.COLOR_BGR2GRAY)
    texture = compute_glcm_features(gray)

    # 4. Botanical health diagnostics (chlorophyll, desiccation, bark, dead tree detection)
    hsv = cv2.cvtColor(cv_img, cv2.COLOR_BGR2HSV)
    hue, sat, val = cv2.split(hsv)
    b, g, r = cv2.split(cv_img.astype(np.float32))
    total_px = max(1, cv_img.shape[0] * cv_img.shape[1])
    green_mask = (hue >= 28) & (hue <= 85) & (sat >= 25) & (val >= 20) & (g > b * 1.08) & (g > r * 1.02)
    green_ratio = float(np.count_nonzero(green_mask) / total_px)
    dry_mask = (hue >= 8) & (hue <= 30) & (sat >= 20) & (val >= 20)
    dry_ratio = float(np.count_nonzero(dry_mask) / total_px)
    bark_mask = (sat <= 70) & (val >= 20) & (val <= 180) & (np.abs(r - g) < 30) & (r >= b)
    bark_ratio = float(np.count_nonzero(bark_mask & ~green_mask) / total_px)
    is_dead_tree = (green_ratio < 0.015) and (dry_ratio >= 0.08 or bark_ratio >= 0.06 or (dry_ratio + bark_ratio) >= 0.10)

    # Combine into unified diagnostic feature map
    features = {
        "is_plant": True,
        "plant_confidence": round(plant_score * 100.0, 1),
        "is_dead_tree": is_dead_tree,
        "chlorophyll_ratio": round(green_ratio, 4),
        "dry_ratio": round(dry_ratio, 4),
        "bark_ratio": round(bark_ratio, 4),
        # Shape metrics (Leaf curling, wilting, deformation)
        "solidity": round(shape_damage["solidity"], 3),
        "compactness": round(shape_damage["compactness"], 3),
        "tortuosity": round(shape_damage["tortuosity"], 3),
        # Texture metrics (Cellular surface regularity, desiccation roughness)
        "glcm_homogeneity": round(texture["homogeneity"], 3),
        "glcm_contrast": round(texture["contrast"], 3),
        "glcm_energy": round(texture["energy"], 3),
        "glcm_correlation": round(texture["correlation"], 3),
        # Visible damage & lesions
        "lesion_ratio": round(shape_damage["lesion_ratio"], 3),
        "laplacian_var": round(shape_damage["laplacian_var"], 1),
        "edge_damage_ratio": round(shape_damage["edge_damage_ratio"], 3),
        # Feature vector for ML model
        "vector": np.array([
            shape_damage["solidity"],
            shape_damage["compactness"],
            texture["homogeneity"],
            texture["contrast"] / 20.0,  # normalized
            texture["energy"],
            shape_damage["lesion_ratio"],
            shape_damage["edge_damage_ratio"],
            min(1.0, shape_damage["laplacian_var"] / 250.0)
        ], dtype=np.float32)
    }

    return features
