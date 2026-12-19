import os
import sys
import unittest
from unittest.mock import patch

import cv2
import numpy as np
import torch
from PIL import Image, ImageDraw

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from feature_extractor import extract_comprehensive_features, verify_is_plant
from inference_engine import run_plant_vision_inference

REJECTION_MESSAGE = "Image Not Detected! Please upload a valid tree or leaf image."


class PlantVerificationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sample_dir = os.path.join(os.path.dirname(__file__), "test_samples")

    def verify_sample(self, filename):
        image = cv2.imread(os.path.join(self.sample_dir, filename))
        self.assertIsNotNone(image, f"Could not load test image: {filename}")
        return verify_is_plant(image)[0]

    def test_accepts_dry_plant_photo(self):
        self.assertTrue(self.verify_sample("neem_dead.jpg"))

    def test_accepts_green_plant_photo(self):
        self.assertTrue(self.verify_sample("neem_healthy.jpg"))

    def test_rejects_non_plant_photo(self):
        self.assertFalse(self.verify_sample("non_plant.jpg"))

    def test_rejects_non_plant_before_loading_prediction_model(self):
        sample_path = os.path.join(self.sample_dir, "non_plant.jpg")
        with patch("inference_engine.get_model", side_effect=AssertionError("model must not run")):
            result = run_plant_vision_inference(Image.open(sample_path))

        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_ai_model_verifies_real_plant(self):
        sample_path = os.path.join(self.sample_dir, "neem_healthy.jpg")
        result = run_plant_vision_inference(Image.open(sample_path))
        self.assertTrue(result["is_plant"])
        self.assertTrue(result["success"])
        self.assertIn("species", result)
        self.assertIn("health", result)

    def test_botanical_verifier_overrides_model_false_negative_at_moderate_score(self):
        class UncertainPlantModel:
            def __call__(self, image_tensor, feature_tensor):
                batch_size = image_tensor.shape[0]
                plant_logits = torch.tensor([[0.2, 0.0]]).expand(batch_size, -1)
                species_logits = torch.zeros((batch_size, 55))
                health_logits = torch.zeros((batch_size, 3))
                return plant_logits, species_logits, health_logits

        sample_path = os.path.join(self.sample_dir, "neem_healthy.jpg")
        features = extract_comprehensive_features(Image.open(sample_path))

        with patch("inference_engine.extract_comprehensive_features", return_value=features), \
                patch("inference_engine.get_model", return_value=UncertainPlantModel()):
            result = run_plant_vision_inference(Image.open(sample_path))

        self.assertTrue(result["is_plant"])
        self.assertTrue(result["success"])

    def test_rejects_face_when_plant_classifier_is_confidently_non_plant(self):
        class ConfidentNonPlantModel:
            def __call__(self, image_tensor, feature_tensor):
                batch_size = image_tensor.shape[0]
                plant_logits = torch.tensor([[3.0, 0.0]]).expand(batch_size, -1)
                species_logits = torch.zeros((batch_size, 55))
                health_logits = torch.zeros((batch_size, 3))
                return plant_logits, species_logits, health_logits

        face = Image.new("RGB", (224, 224), (240, 240, 240))
        ImageDraw.Draw(face).ellipse([50, 20, 174, 200], fill=(225, 175, 140))
        features = {
            "is_plant": True,
            "plant_confidence": 50.0,
            "vector": np.zeros(8, dtype=np.float32),
            "solidity": 0.9,
            "compactness": 0.5,
            "glcm_homogeneity": 0.5,
            "glcm_contrast": 1.0,
            "lesion_ratio": 0.0,
            "edge_damage_ratio": 0.0,
            "laplacian_var": 1.0,
        }

        with patch("inference_engine.extract_comprehensive_features", return_value=features), \
                patch("inference_engine.get_model", return_value=ConfidentNonPlantModel()):
            result = run_plant_vision_inference(face)

        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_ai_model_rejects_human(self):
        # Portrait of human with face skin tones and green shirt
        img = Image.new("RGB", (224, 224), (240, 240, 240))
        d = ImageDraw.Draw(img)
        d.ellipse([80, 20, 144, 90], fill=(225, 175, 140))
        d.rectangle([60, 90, 164, 220], fill=(34, 139, 34))

        result = run_plant_vision_inference(img)
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_ai_model_rejects_vehicle(self):
        # Vehicle / car on road with green body
        img = Image.new("RGB", (224, 224), (80, 80, 80))
        d = ImageDraw.Draw(img)
        d.rectangle([30, 80, 190, 150], fill=(20, 140, 40))
        d.ellipse([50, 140, 80, 170], fill=(10, 10, 10))
        d.ellipse([140, 140, 170, 170], fill=(10, 10, 10))

        result = run_plant_vision_inference(img)
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_ai_model_rejects_building(self):
        # Building facade with windows
        img = Image.new("RGB", (224, 224), (200, 200, 200))
        d = ImageDraw.Draw(img)
        for y in range(20, 200, 30):
            for x in range(20, 200, 30):
                d.rectangle([x, y, x + 20, y + 20], fill=(80, 100, 140))

        result = run_plant_vision_inference(img)
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_accepts_clear_leaf_on_plain_white_background(self):
        sample_path = os.path.join(self.sample_dir, "neem_healthy.jpg")
        leaf = cv2.imread(sample_path)
        h, w = leaf.shape[:2]
        hsv = cv2.cvtColor(leaf, cv2.COLOR_BGR2HSV)
        leaf_mask = (hsv[:, :, 0] >= 25) & (hsv[:, :, 0] <= 95)
        # Create 3x canvas with pure white background
        white_bg = np.ones((h * 3, w * 3, 3), dtype=np.uint8) * 255
        white_bg[h:h * 2, w:w * 2][leaf_mask] = leaf[leaf_mask]

        is_plant, reason, score = verify_is_plant(white_bg)
        self.assertTrue(is_plant)
        self.assertGreater(score, 0.40)

    def test_accepts_clear_leaf_on_plain_dark_background(self):
        sample_path = os.path.join(self.sample_dir, "neem_healthy.jpg")
        leaf = cv2.imread(sample_path)
        h, w = leaf.shape[:2]
        hsv = cv2.cvtColor(leaf, cv2.COLOR_BGR2HSV)
        leaf_mask = (hsv[:, :, 0] >= 25) & (hsv[:, :, 0] <= 95)
        # Create 3x canvas with dark/shadow background
        dark_bg = np.ones((h * 3, w * 3, 3), dtype=np.uint8) * 15
        dark_bg[h:h * 2, w:w * 2][leaf_mask] = leaf[leaf_mask]

        is_plant, reason, score = verify_is_plant(dark_bg)
        self.assertTrue(is_plant)
        self.assertGreater(score, 0.40)

    def test_accepts_full_tree_photo_against_sky(self):
        tree_img = np.ones((400, 400, 3), dtype=np.uint8)
        tree_img[:, :] = (220, 180, 130)  # sky
        # Trunk
        cv2.rectangle(tree_img, (185, 200), (215, 380), (35, 60, 90), -1)
        # Canopy clusters
        for cx, cy, rad in [(200, 140, 70), (160, 150, 50), (240, 150, 50), (200, 90, 45)]:
            cv2.circle(tree_img, (cx, cy), rad, (34, 139, 34), -1)
        # Texture
        np.random.seed(42)
        noise = np.random.randint(-20, 20, (400, 400, 3), dtype=np.int16)
        tree_img = np.clip(tree_img.astype(np.int16) + noise, 0, 255).astype(np.uint8)

        is_plant, reason, score = verify_is_plant(tree_img)
        self.assertTrue(is_plant)
        self.assertGreater(score, 0.40)
        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(tree_img, cv2.COLOR_BGR2RGB)))
        self.assertTrue(result["is_plant"])
        self.assertTrue(result["success"])

    def test_accepts_full_tree_photo_on_dark_background(self):
        tree_img = np.ones((400, 400, 3), dtype=np.uint8) * 20
        cv2.rectangle(tree_img, (185, 200), (215, 380), (35, 60, 90), -1)
        for cx, cy, rad in [(200, 140, 70), (160, 150, 50), (240, 150, 50), (200, 90, 45)]:
            cv2.circle(tree_img, (cx, cy), rad, (34, 139, 34), -1)
        np.random.seed(42)
        noise = np.random.randint(-20, 20, (400, 400, 3), dtype=np.int16)
        tree_img = np.clip(tree_img.astype(np.int16) + noise, 0, 255).astype(np.uint8)

        is_plant, reason, score = verify_is_plant(tree_img)
        self.assertTrue(is_plant)
        self.assertGreater(score, 0.40)
        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(tree_img, cv2.COLOR_BGR2RGB)))
        self.assertTrue(result["is_plant"])
        self.assertTrue(result["success"])

    def test_rejects_human_face_portrait(self):
        face = np.ones((300, 300, 3), dtype=np.uint8) * 200
        cv2.ellipse(face, (150, 150), (70, 95), 0, 0, 360, (130, 170, 220), -1)
        cv2.circle(face, (125, 135), 8, (30, 20, 10), -1)
        cv2.circle(face, (175, 135), 8, (30, 20, 10), -1)
        cv2.ellipse(face, (150, 190), (20, 8), 0, 0, 360, (80, 80, 190), -1)

        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(face, cv2.COLOR_BGR2RGB)))
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_rejects_face_with_green_clothing(self):
        face_green = np.ones((300, 300, 3), dtype=np.uint8) * 200
        cv2.ellipse(face_green, (150, 150), (70, 95), 0, 0, 360, (130, 170, 220), -1)
        cv2.circle(face_green, (125, 135), 8, (30, 20, 10), -1)
        cv2.circle(face_green, (175, 135), 8, (30, 20, 10), -1)
        cv2.ellipse(face_green, (150, 190), (20, 8), 0, 0, 360, (80, 80, 190), -1)
        cv2.rectangle(face_green, (30, 230), (270, 300), (34, 139, 34), -1)

        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(face_green, cv2.COLOR_BGR2RGB)))
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_rejects_unrelated_object_car(self):
        car = np.ones((300, 300, 3), dtype=np.uint8) * 100
        cv2.rectangle(car, (40, 120), (260, 200), (20, 150, 40), -1)
        cv2.circle(car, (80, 200), 25, (20, 20, 20), -1)
        cv2.circle(car, (220, 200), 25, (20, 20, 20), -1)

        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(car, cv2.COLOR_BGR2RGB)))
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_rejects_bottle_image(self):
        # Green bottle
        green_bottle = np.ones((300, 300, 3), dtype=np.uint8) * 240
        cv2.rectangle(green_bottle, (115, 110), (185, 270), (20, 100, 30), -1)
        cv2.rectangle(green_bottle, (138, 40), (162, 110), (20, 100, 30), -1)
        cv2.rectangle(green_bottle, (134, 25), (166, 40), (50, 50, 180), -1)

        result = run_plant_vision_inference(Image.fromarray(cv2.cvtColor(green_bottle, cv2.COLOR_BGR2RGB)))
        self.assertFalse(result["is_plant"])
        self.assertEqual(result["error"], REJECTION_MESSAGE)

    def test_predicts_healthy_and_diseased_with_actual_confidence(self):
        healthy_path = os.path.join(self.sample_dir, "neem_healthy.jpg")
        healthy_res = run_plant_vision_inference(healthy_path)
        self.assertTrue(healthy_res["is_plant"])
        self.assertEqual(healthy_res["health"]["status"], "Healthy")
        self.assertGreater(healthy_res["health"]["confidence"], 90.0)

        dead_path = os.path.join(self.sample_dir, "neem_dead.jpg")
        dead_res = run_plant_vision_inference(dead_path)
        self.assertTrue(dead_res["is_plant"])
        self.assertEqual(dead_res["health"]["status"], "Diseased")
        self.assertGreater(dead_res["health"]["confidence"], 90.0)


if __name__ == "__main__":
    unittest.main()
