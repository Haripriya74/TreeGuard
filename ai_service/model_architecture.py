"""
TreeGuard Multi-Task Plant Vision Model Architecture
Combines MobileNetV3 deep visual representations with structural leaf morphology,
GLCM texture metrics, and visible lesion damage vectors.
"""

import torch
import torch.nn as nn
import torchvision.models as models

class MultiTaskPlantVisionModel(nn.Module):
    def __init__(self, num_species=55, num_health_stages=3, structural_dim=8):
        super(MultiTaskPlantVisionModel, self).__init__()

        # Pretrained MobileNetV3 backbone for transfer learning
        base_model = models.mobilenet_v3_small(weights=models.MobileNet_V3_Small_Weights.DEFAULT)
        # Extract features up to adaptive avg pool
        self.features = base_model.features
        self.avgpool = nn.AdaptiveAvgPool2d((1, 1))

        # CNN feature dimension is 576
        cnn_dim = 576
        self.structural_dim = structural_dim
        combined_dim = cnn_dim + structural_dim

        # Common latent fusion layer
        self.fusion = nn.Sequential(
            nn.Linear(combined_dim, 384),
            nn.BatchNorm1d(384),
            nn.ReLU(),
            nn.Dropout(0.25)
        )

        # 1. Plant Verification Head (Binary: Plant vs Non-Plant)
        self.plant_detector = nn.Sequential(
            nn.Linear(384, 64),
            nn.ReLU(),
            nn.Linear(64, 2)
        )

        # 2. Species Classifier Head (55 classes)
        self.species_classifier = nn.Sequential(
            nn.Linear(384, 256),
            nn.ReLU(),
            nn.Dropout(0.25),
            nn.Linear(256, num_species)
        )

        # 3. Health Stage Head (HEALTHY, STRESSED, DEAD)
        # Strongly conditions on structural, textural, and lesion features
        self.health_classifier = nn.Sequential(
            nn.Linear(384 + structural_dim, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_health_stages)
        )

    def forward(self, img_tensor, structural_features):
        """
        img_tensor: [batch_size, 3, 224, 224]
        structural_features: [batch_size, structural_dim]
        """
        # CNN forward pass
        x = self.features(img_tensor)
        x = self.avgpool(x)
        cnn_emb = torch.flatten(x, 1)

        # Concatenate deep CNN features with handcrafted morphological/texture features
        combined = torch.cat([cnn_emb, structural_features], dim=1)
        latent = self.fusion(combined)

        # Outputs
        plant_logits = self.plant_detector(latent)
        species_logits = self.species_classifier(latent)

        # Health head receives latent + direct structural bypass to prevent color bias
        health_input = torch.cat([latent, structural_features], dim=1)
        health_logits = self.health_classifier(health_input)

        return plant_logits, species_logits, health_logits
