"""
TreeGuard Plant Vision AI Service - REST API
Provides endpoints for plant verification, 55+ species identification,
and multi-feature health classification (never color alone).
"""

import os
import sys
import io
import json
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
from PIL import Image

# Ensure current directory is on python path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from species_catalog import SPECIES_CATALOG
from inference_engine import run_plant_vision_inference, get_model

app = Flask(__name__)

# Pre-warm model on startup
try:
    get_model()
    print("Plant Vision Model pre-warmed and ready.")
except Exception as e:
    print(f"Model warm-up note: {e}")

REJECTION_MESSAGE = "Object cannot be detected! Please upload a valid tree or leaf image."

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "UP",
        "service": "TreeGuard Plant Vision AI Service",
        "species_catalog_size": len(SPECIES_CATALOG),
        "non_plant_rejection": REJECTION_MESSAGE,
        "uncertainty_label": "Unable to determine"
    })

@app.route("/api/ai/species", methods=["GET"])
def list_species():
    return jsonify({
        "total": len(SPECIES_CATALOG),
        "species": SPECIES_CATALOG
    })

def get_image_from_request():
    if "file" in request.files:
        file = request.files["file"]
        if file.filename == "":
            return None, "Empty filename"
        img_bytes = file.read()
        return Image.open(io.BytesIO(img_bytes)).convert("RGB"), None
    elif "image" in request.files:
        file = request.files["image"]
        img_bytes = file.read()
        return Image.open(io.BytesIO(img_bytes)).convert("RGB"), None
    elif request.data:
        try:
            return Image.open(io.BytesIO(request.data)).convert("RGB"), None
        except Exception as e:
            return None, f"Invalid image data: {str(e)}"
    return None, "No image file provided in 'file' or 'image' field."

@app.route("/api/ai/verify", methods=["POST"])
def verify_plant():
    img, err = get_image_from_request()
    if err:
        return jsonify({"success": False, "error": err}), 400

    result = run_plant_vision_inference(img)
    if not result.get("is_plant"):
        return jsonify({
            "success": False,
            "is_plant": False,
            "error": REJECTION_MESSAGE,
            "message": REJECTION_MESSAGE
        }), 200

    return jsonify({
        "success": True,
        "is_plant": True,
        "message": "Plant tissue verified."
    }), 200

@app.route("/api/ai/detect-species", methods=["POST"])
def detect_species():
    img, err = get_image_from_request()
    if err:
        return jsonify({"success": False, "error": err}), 400

    result = run_plant_vision_inference(img)
    if not result.get("is_plant"):
        return jsonify({
            "success": False,
            "is_plant": False,
            "error": REJECTION_MESSAGE,
            "message": REJECTION_MESSAGE
        }), 200

    return jsonify({
        "success": True,
        "is_plant": True,
        "species": result["species"]
    }), 200

@app.route("/api/ai/analyze-health", methods=["POST"])
def analyze_health():
    img, err = get_image_from_request()
    if err:
        return jsonify({"success": False, "error": err}), 400

    result = run_plant_vision_inference(img)
    if not result.get("is_plant"):
        return jsonify({
            "success": False,
            "is_plant": False,
            "error": REJECTION_MESSAGE,
            "message": REJECTION_MESSAGE
        }), 200

    return jsonify({
        "success": True,
        "is_plant": True,
        "health": result["health"],
        "features": result["features"]
    }), 200

@app.route("/api/ai/full-scan", methods=["POST"])
def full_scan():
    img, err = get_image_from_request()
    if err:
        return jsonify({"success": False, "error": err}), 400

    result = run_plant_vision_inference(img)
    if not result.get("is_plant"):
        return jsonify({
            "success": False,
            "is_plant": False,
            "error": REJECTION_MESSAGE,
            "message": REJECTION_MESSAGE
        }), 200

    return jsonify(result), 200

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print(f"Starting TreeGuard Plant Vision AI Service on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False)
