import unittest

import numpy as np

from inference_engine import format_species_prediction


class SpeciesPredictionTests(unittest.TestCase):
    def test_unvalidated_model_never_emits_a_species(self):
        probabilities = np.zeros(55, dtype=np.float32)
        probabilities[0] = 1.0

        prediction = format_species_prediction(probabilities, model_validated=False)

        self.assertEqual(prediction["name"], "Unable to determine")
        self.assertEqual(prediction["confidence"], 0.0)
        self.assertEqual(prediction["alternatives"], [])

    def test_validated_but_ambiguous_scores_abstain(self):
        probabilities = np.zeros(55, dtype=np.float32)
        probabilities[0] = 0.42
        probabilities[1] = 0.40
        probabilities[2] = 0.18

        prediction = format_species_prediction(probabilities, model_validated=True)

        self.assertEqual(prediction["name"], "Unable to determine")

    def test_confident_prediction_reports_raw_softmax_score(self):
        probabilities = np.zeros(55, dtype=np.float32)
        probabilities[0] = 0.75
        probabilities[1] = 0.10
        probabilities[2] = 0.15

        prediction = format_species_prediction(probabilities, model_validated=True)

        self.assertEqual(prediction["name"], "Neem")
        self.assertEqual(prediction["confidence"], 75.0)


if __name__ == "__main__":
    unittest.main()