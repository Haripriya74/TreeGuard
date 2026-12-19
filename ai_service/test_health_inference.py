import os
import unittest
from unittest.mock import patch

import torch
from PIL import Image

from inference_engine import format_health_prediction, run_plant_vision_inference


class FixedHealthModel:
    def __init__(self, health_index):
        self.health_index = health_index

    def __call__(self, image_tensor, feature_tensor):
        health_logits = torch.full((1, 3), -5.0)
        health_logits[0, self.health_index] = 5.0
        return (
            torch.zeros((1, 2)),
            torch.zeros((1, 55)),
            health_logits
        )


class HealthInferenceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sample_path = os.path.join(
            os.path.dirname(__file__), "test_samples", "neem_healthy.jpg"
        )

    def test_unvalidated_health_model_returns_unknown(self):
        prediction = format_health_prediction(torch.tensor([5.0, 1.0, -2.0]), False)

        self.assertEqual(prediction["status"], "UNKNOWN")
        self.assertEqual(prediction["confidence"], 0.0)
        self.assertIn("human-labeled", prediction["explanation"])

    def test_validated_health_head_logits_drive_all_health_stages(self):
        for health_index, expected_status in [(0, "Healthy"), (1, "Diseased"), (2, "Dead")]:
            with self.subTest(status=expected_status):
                with (
                    patch("inference_engine.get_model", return_value=FixedHealthModel(health_index)),
                    patch("inference_engine.species_model_is_validated", return_value=False),
                    patch("inference_engine.health_model_is_validated", return_value=True)
                ):
                    image = Image.open(self.sample_path).convert("RGB")
                    result = run_plant_vision_inference(image)

                self.assertEqual(result["health"]["status"], expected_status)

    def test_high_scores_are_described_as_uncalibrated_model_scores(self):
        prediction = format_health_prediction(torch.tensor([8.0, 0.0, -1.0]), True)

        self.assertEqual(prediction["status"], "Healthy")
        self.assertIn("confidence", prediction["explanation"])


if __name__ == "__main__":
    unittest.main()
