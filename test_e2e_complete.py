import os
import requests
import io
import json
import cv2
import numpy as np
from PIL import Image

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_URL = "http://localhost:8080"
AI_URL = "http://localhost:5001"
EXPECTED_REJECTION = "Object cannot be detected! Please upload a valid tree or leaf image."

print("==================================================")
print("TREEGUARD END-TO-END VALIDATION TEST")
print("==================================================")

# 1. Login as Admin
s = requests.Session()
login_res = s.post(f"{BASE_URL}/api/auth/login", json={"username": "admin", "password": "admin123"})
assert login_res.status_code == 200, f"Login failed: {login_res.text}"
token = login_res.json()["token"]
headers = {"Authorization": f"Bearer {token}"}
print("[PASSED] Admin login successful.")

# Helper to send registration request
def try_register(image_bytes, filename, species=None, model_class=None, model_conf=None):
    tree_data = {"locationAddress": "Bangalore Botanical Reserve"}
    if species:
        tree_data["species"] = species
        tree_data["treeName"] = f"{species} Sapling"
    files = {
        "photo": (filename, image_bytes, "image/jpeg"),
        "tree": ("blob", json.dumps(tree_data), "application/json")
    }
    params = {}
    if model_class is not None:
        params["modelClass"] = model_class
    if model_conf is not None:
        params["modelConfidence"] = model_conf
    return s.post(f"{BASE_URL}/api/trees/with-photo", headers=headers, files=files, params=params)

# Helper to test verify-plant endpoint
def try_verify_plant(image_bytes, filename):
    files = {"photo": (filename, image_bytes, "image/jpeg")}
    return s.post(f"{BASE_URL}/api/trees/verify-plant", headers=headers, files=files)

# TEST 1: Reject Bottle Image
print("\n--- TEST 1: Rejection of Bottle Image ---")
green_bottle = np.ones((300, 300, 3), dtype=np.uint8) * 240
cv2.rectangle(green_bottle, (115, 110), (185, 270), (20, 100, 30), -1)
cv2.rectangle(green_bottle, (138, 40), (162, 110), (20, 100, 30), -1)
cv2.rectangle(green_bottle, (134, 25), (166, 40), (50, 50, 180), -1)
_, bottle_buf = cv2.imencode(".jpg", green_bottle)
bottle_bytes = bottle_buf.tobytes()

verify_bottle = try_verify_plant(bottle_bytes, "bottle.jpg")
print(f"Verify-plant bottle status: {verify_bottle.status_code}, body: {verify_bottle.json()}")
assert verify_bottle.status_code == 400
assert verify_bottle.json().get("error") == EXPECTED_REJECTION

reg_bottle = try_register(bottle_bytes, "bottle.jpg")
print(f"Register bottle status: {reg_bottle.status_code}, body: {reg_bottle.json()}")
assert reg_bottle.status_code == 400
assert reg_bottle.json().get("message") == EXPECTED_REJECTION
print("[PASSED] Bottle correctly rejected with exact message.")

# TEST 2: Reject Face / Person Image
print("\n--- TEST 2: Rejection of Human Face Image ---")
face = np.ones((300, 300, 3), dtype=np.uint8) * 200
cv2.ellipse(face, (150, 150), (70, 95), 0, 0, 360, (130, 170, 220), -1)
cv2.circle(face, (125, 135), 8, (30, 20, 10), -1)
cv2.circle(face, (175, 135), 8, (30, 20, 10), -1)
cv2.ellipse(face, (150, 190), (20, 8), 0, 0, 360, (80, 80, 190), -1)
_, face_buf = cv2.imencode(".jpg", face)
face_bytes = face_buf.tobytes()

verify_face = try_verify_plant(face_bytes, "face.jpg")
print(f"Verify-plant face status: {verify_face.status_code}, body: {verify_face.json()}")
assert verify_face.status_code == 400
assert verify_face.json().get("error") == EXPECTED_REJECTION

reg_face = try_register(face_bytes, "face.jpg")
print(f"Register face status: {reg_face.status_code}, body: {reg_face.json()}")
assert reg_face.status_code == 400
assert reg_face.json().get("message") == EXPECTED_REJECTION
print("[PASSED] Human face correctly rejected with exact message.")

# TEST 3: Register Valid Healthy Neem Leaf
print("\n--- TEST 3: Register Valid Healthy Plant ---")
with open(os.path.join(BASE_DIR, "ai_service", "test_samples", "neem_healthy.jpg"), "rb") as f:
    healthy_bytes = f.read()

verify_healthy = try_verify_plant(healthy_bytes, "neem_healthy.jpg")
print(f"Verify-plant healthy status: {verify_healthy.status_code}, body: {verify_healthy.json()}")
assert verify_healthy.status_code == 200
assert verify_healthy.json().get("isPlant") is True

reg_healthy = try_register(healthy_bytes, "neem_healthy.jpg", species="Neem", model_class="Healthy", model_conf=0.98)
print(f"Register healthy status: {reg_healthy.status_code}")
healthy_body = reg_healthy.json()
print("Registered Tree Code:", healthy_body["tree"]["treeCode"])
print("Initial Health Status:", healthy_body["initialHealth"]["predictedHealth"])
print("Confidence Score:", healthy_body["initialHealth"]["confidenceScore"])
print("Latest Fertilizer Recommendation:\n", healthy_body["tree"]["latestFertilizerRecommendation"])

assert reg_healthy.status_code == 200
assert healthy_body["initialHealth"]["predictedHealth"] == "HEALTHY"
assert "Fertilizer Name:" in healthy_body["tree"]["latestFertilizerRecommendation"]
assert "Purpose:" in healthy_body["tree"]["latestFertilizerRecommendation"]
assert "Recommended Application Guidance:" in healthy_body["tree"]["latestFertilizerRecommendation"]
print("[PASSED] Healthy plant registered with structured fertilizer recommendations.")

# TEST 4: Register Valid Diseased Leaf
print("\n--- TEST 4: Register Valid Diseased Plant ---")
with open(os.path.join(BASE_DIR, "ai_service", "test_samples", "neem_dead.jpg"), "rb") as f:
    dead_bytes = f.read()

verify_dead = try_verify_plant(dead_bytes, "neem_dead.jpg")
print(f"Verify-plant diseased status: {verify_dead.status_code}, body: {verify_dead.json()}")
assert verify_dead.status_code == 200
assert verify_dead.json().get("isPlant") is True

reg_dead = try_register(dead_bytes, "neem_dead.jpg", species="Neem", model_class="Diseased", model_conf=0.95)
print(f"Register diseased status: {reg_dead.status_code}")
dead_body = reg_dead.json()
print("Registered Tree Code:", dead_body["tree"]["treeCode"])
print("Initial Health Status:", dead_body["initialHealth"]["predictedHealth"])
print("Confidence Score:", dead_body["initialHealth"]["confidenceScore"])
print("Latest Fertilizer Recommendation:\n", dead_body["tree"]["latestFertilizerRecommendation"])

assert reg_dead.status_code == 200
assert dead_body["initialHealth"]["predictedHealth"] == "UNHEALTHY"
assert "Fertilizer Name:" in dead_body["tree"]["latestFertilizerRecommendation"]
assert "Purpose:" in dead_body["tree"]["latestFertilizerRecommendation"]
assert "Recommended Application Guidance:" in dead_body["tree"]["latestFertilizerRecommendation"]
print("[PASSED] Diseased plant registered with pathogen treatment fertilizer recommendations.")

# TEST 5: User Camera Photo (Real Leaf)
print("\n--- TEST 5: Register User Camera Leaf Photo ---")
with open(os.path.join(BASE_DIR, "ai_service", "test_samples", "user_camera_preview.jpg"), "rb") as f:
    user_camera_bytes = f.read()

verify_user = try_verify_plant(user_camera_bytes, "user_camera.jpg")
print(f"Verify-plant user camera status: {verify_user.status_code}, isPlant: {verify_user.json().get('isPlant')}")
assert verify_user.status_code == 200
assert verify_user.json().get("isPlant") is True

reg_user = try_register(user_camera_bytes, "user_camera.jpg", species="Mango", model_class="Healthy", model_conf=0.992)
print(f"Register user camera status: {reg_user.status_code}")
user_body = reg_user.json()
print("Registered Tree Code:", user_body["tree"]["treeCode"])
print("Initial Health Status:", user_body["initialHealth"]["predictedHealth"])
print("Confidence Score:", user_body["initialHealth"]["confidenceScore"])
print("Latest Fertilizer Recommendation:\n", user_body["tree"]["latestFertilizerRecommendation"])
assert reg_user.status_code == 200
assert "Fruiting-Plant Fertilizer" in user_body["tree"]["latestFertilizerRecommendation"]
print("[PASSED] User camera leaf photo registered successfully.")

# TEST 6: Dashboard & Recommendations API Verification
print("\n--- TEST 6: Dashboard & Recommendations Query ---")
dash_res = s.get(f"{BASE_URL}/api/dashboard/admin", headers=headers)
assert dash_res.status_code == 200
dash_data = dash_res.json()
print("Total Trees in Dashboard:", dash_data.get("totalTrees"))
print("Total Recommendations:", dash_data.get("totalRecommendations"))
print("Recent Recommendations Count:", len(dash_data.get("recentRecommendations", [])))
if dash_data.get("recentRecommendations"):
    first_rec = dash_data["recentRecommendations"][0]
    print("Recent Recommendation Sample:")
    print("  Tree:", first_rec.get("treeCode"))
    print("  Text:", first_rec.get("recommendationText"))
    print("  Fertilizer:", first_rec.get("fertilizerRecommendation")[:80], "...")

assert dash_data.get("totalTrees") >= 3
assert dash_data.get("totalRecommendations") >= 3
print("[PASSED] Dashboard accurately reflects registered trees and recommendations.")

# TEST 7: Register Completely Dead Tree
print("\n--- TEST 7: Register Completely Dead Tree (Standing Snag) ---")
with open(os.path.join(BASE_DIR, "ai_service", "test_samples", "dead_tree_standing_snag_01.jpg"), "rb") as f:
    dead_tree_bytes = f.read()

verify_dt = try_verify_plant(dead_tree_bytes, "dead_tree_standing_snag_01.jpg")
print(f"Verify-plant dead tree status: {verify_dt.status_code}, body: {verify_dt.json()}")
assert verify_dt.status_code == 200
assert verify_dt.json().get("isPlant") is True

reg_dt = try_register(dead_tree_bytes, "dead_tree_standing_snag_01.jpg", species="Teak", model_class="Dead", model_conf=0.94)
print(f"Register dead tree status: {reg_dt.status_code}")
assert reg_dt.status_code == 200
dt_body = reg_dt.json()
print("Registered Tree Code:", dt_body["tree"]["treeCode"])
print("Initial Health Status:", dt_body["initialHealth"]["predictedHealth"])
print("Confidence Score:", dt_body["initialHealth"]["confidenceScore"])
print("Latest Fertilizer Recommendation:\n", dt_body["tree"]["latestFertilizerRecommendation"])

assert dt_body["initialHealth"]["predictedHealth"] == "DEAD"
assert dt_body["initialHealth"]["predictedHealth"] != "HEALTHY"
assert "None (Replanting Recommended)" in dt_body["tree"]["latestFertilizerRecommendation"]
assert "Tree replacement or replanting is recommended." in dt_body["tree"]["latestRecommendation"]
print("[PASSED] Completely dead tree registered as DEAD (never Healthy) with replanting recommendation.")

# TEST 8: Uncertainty Handling (Confidence < 60%)
print("\n--- TEST 8: Uncertainty Handling (< 60% Confidence) ---")
with open(os.path.join(BASE_DIR, "ai_service", "test_samples", "neem_healthy.jpg"), "rb") as f:
    leaf_bytes = f.read()

reg_uncertain = try_register(leaf_bytes, "uncertain_leaf.jpg", species="Neem", model_class="Healthy", model_conf=0.45)
print(f"Register uncertain status: {reg_uncertain.status_code}, body: {reg_uncertain.json()}")
assert reg_uncertain.status_code == 400
assert "Unable to determine tree health. Please upload a clearer image." in reg_uncertain.json().get("message", "")
print("[PASSED] Uncertain prediction properly rejected with clear instructions.")

# TEST 9: Reject Ceiling Lamp / Indoor Object Photo
print("\n--- TEST 9: Rejection of Ceiling Lamp / Non-Plant Image ---")
lamp_path = os.path.join(BASE_DIR, "backend", "uploads", "images", "health_TREE-BE58590F_1f288652.jpg")
if os.path.exists(lamp_path):
    with open(lamp_path, "rb") as f:
        lamp_bytes = f.read()

    verify_lamp = try_verify_plant(lamp_bytes, "ceiling_lamp.jpg")
    print(f"Verify-plant lamp status: {verify_lamp.status_code}, body: {verify_lamp.json()}")
    assert verify_lamp.status_code == 400
    assert verify_lamp.json().get("error") == EXPECTED_REJECTION
    assert verify_lamp.json().get("isPlant") is False

    reg_lamp = try_register(lamp_bytes, "ceiling_lamp.jpg")
    print(f"Register lamp status: {reg_lamp.status_code}, body: {reg_lamp.json()}")
    assert reg_lamp.status_code == 400
    assert reg_lamp.json().get("message") == EXPECTED_REJECTION
    print("[PASSED] Ceiling lamp photo rejected: never registered, no QR code generated, no health status.")
else:
    print("[SKIP] Lamp image not found on disk.")

print("\n==================================================")
print("ALL END-TO-END VALIDATION TESTS PASSED SUCCESSFULLY!")
print("==================================================")
