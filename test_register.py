import requests
import io
import json
from PIL import Image

s = requests.Session()
login_res = s.post('http://localhost:8080/api/auth/login', json={'username': 'admin', 'password': 'admin123'})
print("Login status:", login_res.status_code)
token = login_res.json().get('token')
headers = {'Authorization': f'Bearer {token}'}

import os
import sys
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ai_service'))
from dataset_generator import create_synthetic_plant_sample

# Create a realistic healthy leaf sample
img_healthy = create_synthetic_plant_sample(0, "HEALTHY")
buf = io.BytesIO()
img_healthy.save(buf, format='JPEG')
img_bytes = buf.getvalue()

tree_json = json.dumps({
    "locationAddress": "GKVK Botanical Garden"
})

files = {
    'photo': ('neem_leaf.jpg', img_bytes, 'image/jpeg'),
    'tree': ('blob', tree_json, 'application/json')
}

res = s.post('http://localhost:8080/api/trees/with-photo', headers=headers, files=files)
print("Registration Status:", res.status_code)
print("Registration Output:", json.dumps(res.json(), indent=2))
