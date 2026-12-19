"""
TreeGuard CLI Predictor
Runs single-image plant vision inference directly from the command line.
Used for testing and as a local subprocess fallback from Spring Boot.
"""

import sys
import os
import json
import argparse

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from inference_engine import run_plant_vision_inference

def main():
    parser = argparse.ArgumentParser(description="TreeGuard Plant Vision CLI Inference")
    parser.add_argument("--image", required=True, help="Path to input image file")
    parser.add_argument("--action", default="full", choices=["full", "species", "health", "verify"])
    args = parser.parse_args()

    if not os.path.exists(args.image):
        print(json.dumps({"success": False, "error": f"File not found: {args.image}"}))
        sys.exit(1)

    result = run_plant_vision_inference(args.image)

    # Filter output if specific action requested
    if not result.get("is_plant"):
        rejection_msg = result.get("error") or "Object cannot be detected! Please upload a valid tree or leaf image."
        print(json.dumps({
            "success": False,
            "is_plant": False,
            "error": rejection_msg,
            "message": rejection_msg
        }))
        sys.exit(0)

    if args.action == "species":
        print(json.dumps({
            "success": True,
            "is_plant": True,
            "species": result["species"]
        }))
    elif args.action == "health":
        print(json.dumps({
            "success": True,
            "is_plant": True,
            "health": result["health"],
            "features": result["features"]
        }))
    else: # full
        print(json.dumps(result))

if __name__ == "__main__":
    main()
