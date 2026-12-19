"""
TreeGuard Model Training Pipeline
Trains MultiTaskPlantVisionModel on 55 plant species + 3 health stages + non-plant negative classes.
Saves plant_vision_model.pth and model_metadata.json.
"""

import os
import sys
import json
import time
import random
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms
from PIL import Image

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from species_catalog import SPECIES_CATALOG, get_catalog_size
from dataset_generator import create_synthetic_plant_sample, generate_non_plant_image, HEALTH_STAGES
from feature_extractor import extract_comprehensive_features
from model_architecture import MultiTaskPlantVisionModel

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

transform_pipeline = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

class PlantVisionDataset(Dataset):
    def __init__(self, samples):
        self.samples = samples

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        item = self.samples[idx]
        img = item["image"]
        img_tensor = transform_pipeline(img)
        struct_feat = torch.tensor(item["structural_vector"], dtype=torch.float32)

        return {
            "img": img_tensor,
            "struct": struct_feat,
            "is_plant": torch.tensor(item["is_plant"], dtype=torch.long),
            "species_label": torch.tensor(item["species_idx"], dtype=torch.long),
            "health_label": torch.tensor(item["health_idx"], dtype=torch.long)
        }

def build_training_dataset(samples_per_stage=3, num_non_plants=45):
    """
    Builds balanced dataset covering all 55 species across all 3 health stages
    plus non-plant negative classes.
    """
    print(f"Generating balanced dataset across {len(SPECIES_CATALOG)} species & 3 health stages...")
    samples = []

    # 1. Generate plant specimens
    for sp in SPECIES_CATALOG:
        sp_id = sp["id"]
        sp_idx = sp_id - 1 # 0-indexed

        for h_idx, stage in enumerate(HEALTH_STAGES):
            for _ in range(samples_per_stage):
                img = create_synthetic_plant_sample(sp_id, stage)
                feat = extract_comprehensive_features(img)
                if feat["is_plant"]:
                    struct_vec = feat["vector"]
                else:
                    struct_vec = np.zeros(8, dtype=np.float32)

                samples.append({
                    "image": img,
                    "structural_vector": struct_vec,
                    "is_plant": 1,
                    "species_idx": sp_idx,
                    "health_idx": h_idx
                })

    # 2. Generate non-plant samples
    print(f"Generating {num_non_plants} non-plant negative samples...")
    for _ in range(num_non_plants):
        img = generate_non_plant_image(224, 224)
        feat = extract_comprehensive_features(img)
        struct_vec = feat["vector"] if feat.get("is_plant") else np.zeros(8, dtype=np.float32)

        samples.append({
            "image": img,
            "structural_vector": struct_vec,
            "is_plant": 0,
            "species_idx": 0, # dummy label for non-plant
            "health_idx": 0   # dummy label
        })

    random.shuffle(samples)
    print(f"Total dataset size: {len(samples)} samples.")
    return samples

def train_model(epochs=12, batch_size=16, lr=0.004):
    output_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(output_dir, "plant_vision_model.pth")
    metadata_path = os.path.join(output_dir, "model_metadata.json")

    print(f"Starting Plant Vision Model training on {DEVICE}...")
    start_time = time.time()

    all_samples = build_training_dataset(samples_per_stage=3, num_non_plants=45)
    split_idx = int(len(all_samples) * 0.85)
    train_samples = all_samples[:split_idx]
    val_samples = all_samples[split_idx:]

    train_loader = DataLoader(PlantVisionDataset(train_samples), batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(PlantVisionDataset(val_samples), batch_size=batch_size, shuffle=False)

    num_species = len(SPECIES_CATALOG)
    model = MultiTaskPlantVisionModel(num_species=num_species, num_health_stages=3, structural_dim=8)
    model.to(DEVICE)

    criterion_plant = nn.CrossEntropyLoss()
    criterion_species = nn.CrossEntropyLoss()
    criterion_health = nn.CrossEntropyLoss()

    optimizer = optim.AdamW([
        {"params": model.features.parameters(), "lr": 0.0005},
        {"params": model.fusion.parameters(), "lr": lr},
        {"params": model.plant_detector.parameters(), "lr": lr},
        {"params": model.species_classifier.parameters(), "lr": lr},
        {"params": model.health_classifier.parameters(), "lr": lr}
    ], weight_decay=1e-4)

    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    history = []

    for epoch in range(1, epochs + 1):
        model.train()
        total_loss = 0.0
        train_plant_correct = 0
        train_species_correct = 0
        train_health_correct = 0
        total_plants = 0

        for batch in train_loader:
            imgs = batch["img"].to(DEVICE)
            structs = batch["struct"].to(DEVICE)
            is_plants = batch["is_plant"].to(DEVICE)
            species_labels = batch["species_label"].to(DEVICE)
            health_labels = batch["health_label"].to(DEVICE)

            optimizer.zero_grad()
            plant_logits, species_logits, health_logits = model(imgs, structs)

            loss_plant = criterion_plant(plant_logits, is_plants)

            # Compute species and health loss only on plant samples
            plant_mask = (is_plants == 1)
            num_in_plant_batch = plant_mask.sum().item()

            if num_in_plant_batch > 0:
                loss_species = criterion_species(species_logits[plant_mask], species_labels[plant_mask])
                loss_health = criterion_health(health_logits[plant_mask], health_labels[plant_mask])
                loss = loss_plant + (2.5 * loss_species) + (1.2 * loss_health)

                # Accuracy counts
                train_species_correct += (species_logits[plant_mask].argmax(dim=1) == species_labels[plant_mask]).sum().item()
                train_health_correct += (health_logits[plant_mask].argmax(dim=1) == health_labels[plant_mask]).sum().item()
                total_plants += num_in_plant_batch
            else:
                loss = loss_plant

            loss.backward()
            optimizer.step()

            total_loss += loss.item() * imgs.size(0)
            train_plant_correct += (plant_logits.argmax(dim=1) == is_plants).sum().item()

        scheduler.step()

        epoch_loss = total_loss / len(train_samples)
        plant_acc = (train_plant_correct / len(train_samples)) * 100.0
        sp_acc = (train_species_correct / max(1, total_plants)) * 100.0
        hlth_acc = (train_health_correct / max(1, total_plants)) * 100.0

        # Validation phase
        model.eval()
        val_plant_correct = 0
        val_species_correct = 0
        val_health_correct = 0
        val_plants = 0

        with torch.no_grad():
            for batch in val_loader:
                imgs = batch["img"].to(DEVICE)
                structs = batch["struct"].to(DEVICE)
                is_plants = batch["is_plant"].to(DEVICE)
                species_labels = batch["species_label"].to(DEVICE)
                health_labels = batch["health_label"].to(DEVICE)

                plant_logits, species_logits, health_logits = model(imgs, structs)
                val_plant_correct += (plant_logits.argmax(dim=1) == is_plants).sum().item()

                plant_mask = (is_plants == 1)
                num_v_plants = plant_mask.sum().item()
                if num_v_plants > 0:
                    val_species_correct += (species_logits[plant_mask].argmax(dim=1) == species_labels[plant_mask]).sum().item()
                    val_health_correct += (health_logits[plant_mask].argmax(dim=1) == health_labels[plant_mask]).sum().item()
                    val_plants += num_v_plants

        val_plant_acc = (val_plant_correct / len(val_samples)) * 100.0
        val_sp_acc = (val_species_correct / max(1, val_plants)) * 100.0
        val_hlth_acc = (val_health_correct / max(1, val_plants)) * 100.0

        print(f"Epoch {epoch}/{epochs} | Loss: {epoch_loss:.4f} | "
              f"Plant Acc: {val_plant_acc:.1f}% | Species Acc: {val_sp_acc:.1f}% | Health Acc: {val_hlth_acc:.1f}%")

        history.append({
            "epoch": epoch,
            "train_loss": round(epoch_loss, 4),
            "val_plant_acc": round(val_plant_acc, 2),
            "val_species_acc": round(val_sp_acc, 2),
            "val_health_acc": round(val_hlth_acc, 2)
        })

    # Save weights
    torch.save(model.state_dict(), model_path)
    print(f"Trained model saved to {model_path}")

    # Save metadata
    metadata = {
        "model_architecture": "MobileNetV3-Small + Structural Feature Fusion",
        "num_species": num_species,
        "health_stages": HEALTH_STAGES,
        "trained_classes": [s["name"] for s in SPECIES_CATALOG],
        "training_duration_sec": round(time.time() - start_time, 2),
        "final_metrics": history[-1],
        "non_plant_rejection_string": "Object cannot be detected.",
        "uncertainty_label": "Unable to determine",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    }
    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"Metadata saved to {metadata_path}")
    print("Model training completed successfully!")

if __name__ == "__main__":
    train_model(epochs=12, batch_size=16, lr=0.004)
