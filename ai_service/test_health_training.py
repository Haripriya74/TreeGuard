import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from PIL import Image

from dataset_generator import HEALTH_STAGES
from train_plant_model import (
    classification_metrics,
    ensure_disjoint_splits,
    load_labeled_samples,
)


class HealthTrainingDataTests(unittest.TestCase):
    def create_image(self, path, color):
        path.parent.mkdir(parents=True, exist_ok=True)
        Image.new("RGB", (24, 24), color).save(path)

    def test_loader_preserves_distinct_human_health_labels(self):
        with tempfile.TemporaryDirectory() as temp_dir, patch(
                "train_plant_model.MIN_IMAGES_PER_CLASS", 1):
            split = Path(temp_dir) / "train"
            for index, stage in enumerate(HEALTH_STAGES):
                self.create_image(split / "health" / stage / "example.jpg", (index * 60, 10, 20))
            self.create_image(split / "non_plant" / "example.jpg", (250, 250, 250))

            samples = load_labeled_samples(temp_dir, "train")

        labels = {
            Path(sample["image_path"]).parent.name: sample["health_idx"]
            for sample in samples
            if sample["health_idx"] >= 0
        }
        self.assertEqual(labels, {stage: index for index, stage in enumerate(HEALTH_STAGES)})

    def test_loader_requires_all_three_labeled_health_stages(self):
        with tempfile.TemporaryDirectory() as temp_dir, patch(
                "train_plant_model.MIN_IMAGES_PER_CLASS", 1):
            split = Path(temp_dir) / "train"
            self.create_image(split / "health" / "HEALTHY" / "example.jpg", (10, 20, 30))
            self.create_image(split / "non_plant" / "example.jpg", (30, 20, 10))

            with self.assertRaisesRegex(ValueError, "STRESSED needs at least"):
                load_labeled_samples(temp_dir, "train")

    def test_identical_images_cannot_leak_across_validation_split(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            image_path = Path(temp_dir) / "same.jpg"
            self.create_image(image_path, (10, 20, 30))
            sample = {"image_path": str(image_path)}

            with self.assertRaisesRegex(ValueError, "identical image"):
                ensure_disjoint_splits([sample], [sample])

    def test_health_metrics_report_real_per_class_recall(self):
        confusion = np.array([
            [4, 1, 0],
            [1, 3, 1],
            [0, 1, 4]
        ])

        metrics = classification_metrics(confusion)

        self.assertEqual(metrics["accuracy"], 73.33)
        self.assertEqual(metrics["balanced_accuracy"], 73.33)
        self.assertEqual(metrics["recall_by_class"]["STRESSED"], 60.0)
        self.assertEqual(metrics["support_by_class"]["DEAD"], 5)


if __name__ == "__main__":
    unittest.main()
