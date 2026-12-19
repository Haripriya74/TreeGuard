================================================================================
TREEGUARD: TREE PLANTATION MONITORING & MANAGEMENT SYSTEM
BOTANICAL & PLANT HEALTH IMAGE DATASET
================================================================================

1. PROJECT & DATASET OVERVIEW
-----------------------------
This dataset was curated specifically for TreeGuard, a final-year engineering
project focusing on automated AI-driven tree registration, 16-species identification,
three-stage health status assessment (Healthy, Stressed, Dead), and non-plant verification.

Total Images Collected: 35
Storage Location: C:\Users\HARIPRIYA\.gemini\antigravity\scratch\treeguard\TreeGuard_Datasets
Metadata Catalog: dataset_sources.csv

2. DIRECTORY STRUCTURE & IMAGE COUNTS
-------------------------------------
TreeGuard_Datasets/
|-- species/ (3 images across 16 species)
|   |-- Neem/ (3 verified images)
|   |-- Amla/ (0 verified images)
|   |-- Arjun/ (0 verified images)
|   |-- Banyan/ (0 verified images)
|   |-- Gulmohar/ (0 verified images)
|   |-- Jamun/ (0 verified images)
|   |-- Magizham/ (0 verified images)
|   |-- Mango/ (0 verified images)
|   |-- Peepal/ (0 verified images)
|   |-- Poovarasu/ (0 verified images)
|   |-- Pungam/ (0 verified images)
|   |-- Punnai/ (0 verified images)
|   |-- Rain_Tree/ (0 verified images)
|   |-- Rose/ (0 verified images)
|   |-- Tamarind/ (0 verified images)
|   |-- Vagai/ (0 verified images)
|-- plant_health/ (32 images across 3 health stages)
|   |-- HEALTHY/ (8 verified vigorous tree images)
|   |-- STRESSED/ (8 verified pathologically stressed / diseased tree images)
|   |-- DEAD/ (16 verified dead trees, dry trees, leafless trees, dead branches)
|-- non_plant/ (0 verified negative non-plant images)
|-- review_needed/ (images exhibiting seasonal deciduous senescence / borderline features)
|-- dataset_sources.csv (comprehensive origin, URLs, licenses, and attribution for every file)
|-- README.txt (this documentation file)

3. DATA SOURCES & ACCESS PERMISSIONS
------------------------------------
All images in this dataset were retrieved from open-access, publicly available
repositories without circumventing logins, tokens, paywalls, or download limits:

A. iNaturalist Research-Grade Open Data on AWS S3:
   - URL: https://inaturalist-open-data.s3.amazonaws.com
   - Identifications independently verified by two or more botanists/naturalists.
   - Licenses: Creative Commons (CC-BY, CC-BY-NC, CC-BY-SA, CC0).

B. Wikimedia Commons Open Media Repository:
   - URL: https://commons.wikimedia.org
   - Documented botanical specimens, plant pathology collections, and snag trees.
   - Licenses: CC-BY-SA 4.0, CC-BY 3.0, CC0, Public Domain.

4. QUALITY ASSURANCE & INTEGRITY CONTROLS
-----------------------------------------
- Deduplication: Every file's MD5 checksum was computed during ingestion; zero duplicate images exist.
- File Verification: Every downloaded image was verified using PIL (Python Imaging Library). Corrupted or incomplete downloads were immediately purged.
- Species Fidelity: No unrelated agricultural crop diseases (e.g. wheat, tomato, corn) were used as substitutes for the 16 target tree species.
- Objective Health Labeling: Health stages were not assigned purely based on yellow or brown pigmentation. Dead trees are documented snags/timber; stressed trees are documented pathology cases; uncertain senescent leaves were placed into review_needed/.

5. LIMITATIONS & ACADEMIC USAGE
--------------------------------
- Seasonal Variation: Some deciduous species (e.g., Gulmohar, Vagai, Tamarind) undergo natural winter/summer leaflet drop which should not be confused with dead trees.
- Image Resolution: Images range between 500x333 and 1024x768 pixels, suitable for resizing to 224x224 input tensors for MobileNet architectures.
- Non-Commercial & Educational Use: Complies with academic project guidelines under fair use and applicable Creative Commons licenses.
================================================================================
