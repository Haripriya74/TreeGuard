# TREEGUARD – Smart Tree Monitoring & Survival Tracking System with AI Plant Vision

A full-stack, enterprise-grade tree monitoring and survival tracking platform engineered for environmental agencies, botanical gardens, and urban forestry initiatives. Features a dedicated **PyTorch Plant-Vision Deep Learning Microservice (55+ species)**, multi-spectral morphological health diagnostics, non-plant image rejection, Google Lens–scannable QR passports, GPS mapping, deterministic rule-based care recommendations, and role-isolated dashboards.

---

## 7-Module Architecture

1. **MODULE 1: User & Authentication**
   - Role-Based Access Control (`ADMIN`, `CARETAKER`).
   - BCrypt password hashing with Spring Security 6 stateless sessions and JWT Bearer tokens.
2. **MODULE 2: Tree Registration & Google Lens QR Badges**
   - Simplified photo-first tree registration: upload/capture foliage to auto-detect botanical species and auto-populate metadata.
   - Unique alphanumeric Tree ID generation (`TREE-XXXXXXXX`).
   - Browser Geolocation API GPS capture with Leaflet.js & OpenStreetMap live pins.
   - ZXing QR code generation encoded with the frontend's LAN HTTP URL so phone cameras on the same network can open public tree passports.
   - Public Tree Passport page rendering real-time GPS coordinates, planting history, latest health stage, and AI diagnostic metrics without login requirement.
3. **MODULE 3: Caretaker Management & Multi-Tree Allocation**
   - Caretaker profile management with phone/email contacts and active assignment quotas.
   - Strict backend data isolation ensuring caretakers only view and inspect trees assigned to them.
4. **MODULE 4: AI Plant-Vision Health Monitoring**
   - Real-time photo capture and upload for automated botanical analysis.
   - Non-plant image detection: Rejects human faces, furniture, vehicles, documents, and abstract patterns with the exact message: `"Object cannot be detected."`
   - Health stages use the learned MobileNetV3 health head trained on labeled photographs; morphology and texture are model inputs, not hard-coded health labels.
   - Health results are `HEALTHY`, `STRESSED`, `DEAD`, or `UNKNOWN` when no validated labeled model is installed.
   - Species predictions are withheld until a model has been evaluated on a separate, human-labeled real-image validation set. Scores are raw model scores, not calibrated probabilities.
5. **MODULE 5: Growth & Survival Tracking**
   - Periodic monitoring logs (`SURVIVED`, `AT_RISK`, `DEAD`).
   - Height growth delta calculations, canopy width changes, and historical photo timelines.
6. **MODULE 6: Deterministic Recommendation Engine**
   - Deterministic rule-based arbitration with priority levels (`URGENT > HIGH > NORMAL`).
   - Dispatches actionable care instructions based on species needs and health state (watering, pruning, soil aeration, disease intervention, or replanting).
7. **MODULE 7: Dashboard & Analytics**
   - Real-time metric aggregations and Chart.js visualizations.
   - Survival rates, species distribution, health breakdown, and inspection activity for both Admin and Caretaker portals.

---

## AI Plant-Vision Microservice (`ai_service/`)

The system integrates a dedicated Python microservice running on port **5001** (with Java Spring Boot automatic fallback via CLI ProcessBuilder):

### 1. 55-Species Botanical Catalog
The service catalogs 55 ecologically vital and urban forestry tree/plant species, including:
- **Urban & Shade Trees**: *Neem (Azadirachta indica)*, *Peepal (Ficus religiosa)*, *Banyan (Ficus benghalensis)*, *Gulmohar (Delonix regia)*, *Teak (Tectona grandis)*, *Ashoka (Polyalthia longifolia)*, *Mahogany (Swietenia mahagoni)*, *Rosewood (Dalbergia latifolia)*, *Rain Tree (Albizia saman)*, *Copperpod (Peltophorum pterocarpum)*, *Silver Oak (Grevillea robusta)*, *Jacaranda (Jacaranda mimosifolia)*.
- **Fruit & Agricultural Trees**: *Mango (Mangifera indica)*, *Tamarind (Tamarindus indica)*, *Coconut Palm (Cocos nucifera)*, *Guava (Psidium guajava)*, *Jackfruit (Artocarpus heterophyllus)*, *Pomegranate (Punica granatum)*, *Papaya (Carica papaya)*, *Amla (Phyllanthus emblica)*, *Jamun (Syzygium cumini)*, *Banana Tree (Musa acuminata)*.
- **Herbal & Medicinal Plants**: *Tulsi (Ocimum sanctum)*, *Moringa (Moringa oleifera)*, *Curry Leaf (Murraya koenigii)*, *Aloe Vera (Aloe barbadensis)*, *Hibiscus (Hibiscus rosa-sinensis)*.
- **Conifers & Palms**: *Eucalyptus*, *Bamboo (Bambusa vulgaris)*, *Areca Palm (Dypsis lutescens)*, *Date Palm (Phoenix dactylifera)*, *Fiddle Leaf Fig*, *Rubber Plant (Ficus elastica)*, *Snake Plant*, *Monstera*.

### 2. Physical & Morphological Feature Extraction
To guarantee health diagnosis is **never based on color alone**, the feature extractor measures:
| Metric | Method | Purpose |
| :--- | :--- | :--- |
| **Contour Solidity** | Convex Hull Area Ratio | Quantifies wilting, curling, and shriveling deformation |
| **Contour Compactness** | Perimeter² / (4π × Area) | Measures irregular leaf boundary distress |
| **GLCM Homogeneity** | Gray-Level Co-occurrence Matrix | Detects surface roughness and micro-structural decay |
| **GLCM Contrast** | Second-order texture variance | Identifies fungal spots, insect pitting, and texture disruptions |
| **Lesion Ratio** | Multiscale spatial thresholding | Calculates necrotic area coverage independent of baseline hue |
| **Biological Pigment Variance**| Color-space boundary analysis | Differentiates organic cellular patterns from synthetic artifacts |

### 3. Non-Plant Rejection & Uncertainty
- Images that fail plant verification are rejected before species or health inference with the exact message `"Object cannot be detected."`:
  ```json
  {
    "status": "error",
    "message": "Object cannot be detected."
  }
  ```
- Species identification returns `"Unable to determine"` until a validated model is available, or when model scores are weak or ambiguous. Current weights were trained on synthetic silhouette templates and are not valid for real-world species identification.
  ```json
  {
      "species": {
         "name": "Unable to determine",
         "scientific_name": "Inconclusive",
         "family": "N/A",
         "confidence": 0.0,
         "alternatives": []
      }
  }
  ```

The checked-in checkpoint was not trained on human-labeled health stages, so health results remain `UNKNOWN`; its synthetic diagnostic scores are not used or reported as real-world accuracy. No labeled training dataset is checked in. To train, create `ai_service/labeled_data/{train,validation}/health/{HEALTHY,STRESSED,DEAD}/` and `non_plant/` directories, with at least five independently photographed, human-labeled images in each health and non-plant class in both splits. For species training, also create `species/{1..55}/` and add at least five labeled images per species in each split. Keep the validation images separate from training images; byte-identical files across splits are rejected. Run `python train_plant_model.py` from `ai_service`. The trainer learns health labels, reports held-out per-stage recall and balanced accuracy, and enables health predictions only when balanced accuracy is at least 70% and every stage recall is at least 50%. If those criteria are not met, health remains `UNKNOWN`. Synthetic samples are not accepted by the trainer.

---

## Google Lens QR Code Integration

Each registered tree receives a unique QR badge formatted as a universal HTTP URL. The backend detects its active LAN address for new registrations, and Vite listens on the network interface:
```text
http://<computer-LAN-IP>:5173/trees/code/TREE-XXXXXXXX
```
- Set `TREEGUARD_FRONTEND_URL` to a reachable HTTP or HTTPS frontend base URL (for example, `http://192.168.1.25:5173` or a deployed domain) when automatic network selection is unsuitable. Localhost URLs are rejected because they cannot be opened from another phone. Use a URL that resolves to the frontend from the phone; for a LAN address, both devices must be on the same network.
- **Google Lens Scanning**: When scanned with Google Lens or any standard smartphone camera, the device automatically prompts to open the URL directly in the browser.
- **Public Tree Passport**: Resolves to a responsive, standalone public passport page showing:
  - Official Tree ID badge & verification pill.
  - Interactive Leaflet.js GPS map showing the tree's exact coordinates.
  - Botanical species name and planting date.
  - Current health stage badge (`HEALTHY`, `STRESSED`, `UNHEALTHY`, `DEAD`).
  - Multi-feature AI diagnostic indicators (Wilting Index, Texture Uniformity, Lesion Area, Confidence Score).
  - Assigned Caretaker contact and latest maintenance recommendations.
- **In-App QR Scanner**: Admin and Caretaker dashboards include a built-in camera and image-upload scanner with automated regex pattern matching (`(TREE-[A-Z0-9]+)`), automatically navigating directly to the tree record.

---

## Technology Stack

- **AI Microservice**: Python 3.10+, PyTorch 2.9, Torchvision, OpenCV 5.0, Flask 2.3, NumPy
- **Backend**: Java 17, Spring Boot 3.3.5, Spring Security 6, Spring Data JPA, JWT (jjwt 0.11.5), ZXing 3.5.3, H2 Database (`./data/treeguard_db`)
- **Frontend**: React.js 18, Vite, React Router 6, Leaflet.js & OpenStreetMap, Chart.js, HTML5-QRCode, Lucide Icons
- **Authentication**: JWT Bearer Tokens with Role-Based Access Control

---

## Quick Start Guide

### Prerequisites
- Python 3.10+ (with `torch`, `torchvision`, `opencv-python`, `flask`)
- Java 17+ (JDK)
- Node.js 18+ and npm

### One-Click Launch (All 3 Services)
To start the AI Microservice, Spring Boot backend, and React Vite frontend concurrently in dedicated console windows:
```powershell
.\start-treeguard.bat
```

### Starting Services Individually

1. **AI Plant-Vision Microservice (Port 5001)**:
   ```powershell
   cd ai_service
   python app.py
   ```
   *Health Check*: `http://localhost:5001/health`

2. **Backend (Port 8080)**:
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   *API Root*: `http://localhost:8080/api`

3. **Frontend (Port 5173)**:
   ```powershell
   cd frontend
   npm run dev
   ```
   *Web App*: `http://localhost:5173`

---

## Default Login Credentials

| Role | Username | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | Full access: tree registration, AI detection, caretaker allocations, system analytics |
| **Caretaker 1** | `caretaker1` | `caretaker123` | Assigned trees (e.g. Neem, Peepal), health inspections, maintenance logs |
| **Caretaker 2** | `caretaker2` | `caretaker123` | Assigned trees (e.g. Banyan, Gulmohar), health inspections, maintenance logs |

---

## REST API Specification

### AI Vision Service (`http://localhost:5001`)
- `GET /health` — Service status, species catalog count, and rejection contract.
- `POST /api/ai/verify` — Validates whether an image contains plant foliage.
- `POST /api/ai/detect-species` — Classifies species across 55 botanical classes with confidence score.
- `POST /api/ai/analyze-health` — Returns a health stage (`HEALTHY`, `STRESSED`, `DEAD`) only when the learned model passes held-out labeled validation; otherwise returns `UNKNOWN`.
- `POST /api/ai/full-scan` — Combined species detection, morphological health analysis, and recommendation generation.

### Spring Boot Backend (`http://localhost:8080/api`)
- `POST /auth/login` — Authenticate and receive JWT token.
- `GET /trees` — Retrieve all trees (Admin) or assigned trees (Caretaker).
- `POST /trees` — Register new tree with GPS coordinates, auto-detected species, and generated QR badge.
- `POST /trees/detect-species` — Multipart photo species auto-detection endpoint (used by registration modal).
- `GET /trees/public/{treeCode}` — Public passport endpoint (accessible without authentication).
- `POST /health/analyze` — Upload inspection foliage photo; runs OpenCV + PyTorch diagnosis and logs health update.
- `GET /analytics/dashboard` — Aggregated survival rates, species counts, and health statistics.

---

## Recommendation Decision Matrix

| Condition | Generated Care Recommendation | Priority |
| :--- | :--- | :--- |
| **HEALTHY** | *"Continue regular watering and maintenance."* | `NORMAL` |
| **STRESSED** | *"Increase watering, inspect leaf moisture, and monitor more frequently."* | `HIGH` |
| **UNHEALTHY** | *"Immediate tree maintenance, organic pest control, and health inspection required."* | `URGENT` |
| **AT_RISK** | *"Urgent caretaker attention required to prevent sapling mortality."* | `URGENT` |
| **DEAD** | *"Tree replacement or replanting is recommended."* | `URGENT` |
| **OVERDUE (>14 days)** | *"Monitoring update is overdue. Please inspect the tree and upload a new photo."* | `HIGH` |