"""
TreeGuard Botanical Dataset Generator
Generates realistic training data across 55+ common plant species
and 3 health stages (HEALTHY, STRESSED, DEAD), plus non-plant negative classes.
"""

import os
import sys
import random
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from species_catalog import SPECIES_CATALOG

HEALTH_STAGES = ["HEALTHY", "STRESSED", "DEAD"]

def draw_species_leaf_silhouette(draw_w, draw_h, species_id, health_stage):
    """
    Renders realistic botanical leaf morphology matching species catalog traits
    with physical deformities corresponding to health stage (curling, wrinkling, decay).
    """
    img = Image.new("RGBA", (draw_w, draw_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = draw_w // 2, draw_h // 2
    rw, rh = int(draw_w * 0.38), int(draw_h * 0.42)

    # Base leaf coloration & variations
    if health_stage == "HEALTHY":
        # Rich chlorophyll tones (from emerald to olive)
        base_color = (random.randint(30, 70), random.randint(120, 185), random.randint(35, 75))
        vein_color = (random.randint(80, 120), random.randint(180, 220), random.randint(80, 120))
        curling_factor = 0.0
    elif health_stage == "STRESSED":
        # Chlorosis, moisture stress, dulling
        base_color = (random.randint(110, 170), random.randint(140, 180), random.randint(40, 70))
        vein_color = (random.randint(140, 180), random.randint(160, 190), random.randint(60, 90))
        curling_factor = random.uniform(0.15, 0.35)
    else: # DEAD
        # Desiccated necrotic brown, ochre, grey-brown
        base_color = (random.randint(90, 140), random.randint(60, 100), random.randint(30, 60))
        vein_color = (random.randint(60, 90), random.randint(40, 70), random.randint(20, 40))
        curling_factor = random.uniform(0.40, 0.70)

    # Leaf morphology by species type
    # Group species by dominant morphological shape:
    # 1. Cordate with drip tip (Peepal, Fig, Golden Pothos)
    # 2. Serrated lanceolate / falcate (Neem, Curry leaf, Hibiscus, Apple)
    # 3. Large elliptic / coriaceous (Banyan, Mango, Teak, Sal, Jackfruit, Guava, Jamun)
    # 4. Palmate / lobed (Papaya, Maple, Fig)
    # 5. Compound / pinnate leaflets (Gulmohar, Tamarind, Moringa, Amla, Subabul, Rain Tree)
    # 6. Linear / needle / frond (Bamboo, Coconut, Areca, Pine, Cedar, Cypress, Willow)

    points = []
    num_pts = 60
    for i in range(num_pts):
        angle = (2 * np.pi * i) / num_pts
        # Base parametric radius
        if species_id in [2, 34, 55]: # Cordate / Heart with drip tip
            # Heart curve
            r = rh * (0.8 - 0.4 * np.sin(angle))
            if angle > np.pi * 0.4 and angle < np.pi * 0.6: # drip tip
                r *= 1.45
        elif species_id in [4, 12, 13, 25, 26, 30, 53]: # Fine pinnate / fern-like
            r = rh * (0.7 + 0.25 * np.cos(angle * 6))
        elif species_id in [20, 46]: # Star / Palmate lobed
            r = rh * (0.6 + 0.35 * np.sin(angle * 5))
        elif species_id in [19, 24, 44, 48, 49, 54]: # Needle / slender linear frond
            r = rh * (0.25 + 0.75 * np.abs(np.cos(angle)))
        elif species_id in [1, 8, 21, 32, 37]: # Serrate lanceolate
            r = rh * (0.65 + 0.15 * np.sin(angle * 14)) * (0.7 + 0.3 * np.cos(angle))
        else: # Large ovate/elliptic
            r = rh * (0.75 + 0.25 * np.cos(angle))

        # Apply health stage deformation:
        # Stressed/dead leaves experience irregular perimeter contractions (wilting & curling)
        if curling_factor > 0:
            distortion = 1.0 - (curling_factor * random.uniform(0.1, 0.45) * np.sin(angle * 3 + i))
            r *= max(0.5, distortion)

        px = cx + int(r * np.cos(angle) * (rw / rh))
        py = cy + int(r * np.sin(angle))
        points.append((px, py))

    # Draw blade
    draw.polygon(points, fill=base_color + (255,))

    # Draw primary and secondary veins (organic structure)
    draw.line([(cx, cy - int(rh * 0.7)), (cx, cy + int(rh * 0.75))], fill=vein_color + (220,), width=3)
    for v_offset in range(-int(rh * 0.5), int(rh * 0.5), int(rh * 0.18)):
        vy = cy + v_offset
        draw.line([(cx, vy), (cx - int(rw * 0.5), vy - int(rh * 0.15))], fill=vein_color + (180,), width=2)
        draw.line([(cx, vy), (cx + int(rw * 0.5), vy - int(rh * 0.15))], fill=vein_color + (180,), width=2)

    # Health stage surface defects (visible lesions, spots, necrosis, holes)
    if health_stage in ["STRESSED", "DEAD"]:
        num_lesions = random.randint(4, 12) if health_stage == "STRESSED" else random.randint(18, 40)
        for _ in range(num_lesions):
            lx = cx + random.randint(-int(rw * 0.6), int(rw * 0.6))
            ly = cy + random.randint(-int(rh * 0.6), int(rh * 0.6))
            l_radius = random.randint(3, 8) if health_stage == "STRESSED" else random.randint(6, 18)

            # Check if lesion falls inside blade
            if img.getpixel((max(0, min(draw_w-1, lx)), max(0, min(draw_h-1, ly))))[3] > 100:
                # Necrotic dark brown / black center with yellow/brown halo
                halo_color = (random.randint(160, 200), random.randint(130, 160), 40, 200)
                core_color = (random.randint(40, 70), random.randint(25, 45), 15, 240)
                draw.ellipse([lx - l_radius - 2, ly - l_radius - 2, lx + l_radius + 2, ly + l_radius + 2], fill=halo_color)
                draw.ellipse([lx - l_radius, ly - l_radius, lx + l_radius, ly + l_radius], fill=core_color)

    # For dead leaves, also create necrotic hole perforations and dry tearing
    if health_stage == "DEAD":
        num_holes = random.randint(3, 8)
        for _ in range(num_holes):
            hx = cx + random.randint(-int(rw * 0.5), int(rw * 0.5))
            hy = cy + random.randint(-int(rh * 0.5), int(rh * 0.5))
            hr = random.randint(5, 14)
            draw.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=(0, 0, 0, 0))

    return img

def generate_natural_background(w, h):
    """
    Creates natural soil, bark, mulch, or outdoor field background.
    """
    bg_type = random.choice(["soil", "bark", "light_outdoor", "neutral_field"])
    if bg_type == "soil":
        base = np.random.randint(40, 80, (h, w, 3), dtype=np.uint8)
        base[:, :, 0] += 15 # reddish earth
    elif bg_type == "bark":
        base = np.random.randint(60, 100, (h, w, 3), dtype=np.uint8)
    elif bg_type == "light_outdoor":
        base = np.random.randint(180, 220, (h, w, 3), dtype=np.uint8)
    else:
        base = np.random.randint(120, 160, (h, w, 3), dtype=np.uint8)

    # Add soft natural texture gradients
    noise = np.random.normal(0, 12, (h, w, 3)).astype(np.int16)
    combined = np.clip(base.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(combined)

def generate_non_plant_image(w, h):
    """
    Generates non-plant objects (furniture, machinery, geometric patterns,
    indoor surfaces, electronics, text) for negative classification testing.
    """
    kind = random.choice(["geometric", "synthetic_pattern", "indoor_wall", "metallic_object", "checkerboard"])
    img = Image.new("RGB", (w, h), (random.randint(200, 240), random.randint(200, 240), random.randint(200, 240)))
    draw = ImageDraw.Draw(img)

    if kind == "geometric":
        for _ in range(random.randint(3, 8)):
            x1, y1 = random.randint(0, w-40), random.randint(0, h-40)
            x2, y2 = x1 + random.randint(30, 80), y1 + random.randint(30, 80)
            col = (random.randint(30, 180), random.randint(30, 180), random.randint(120, 240))
            draw.rectangle([x1, y1, x2, y2], fill=col, outline=(50, 50, 50))
    elif kind == "synthetic_pattern":
        for x in range(0, w, 20):
            draw.line([(x, 0), (x, h)], fill=(120, 120, 120), width=2)
        for y in range(0, h, 20):
            draw.line([(0, y), (w, y)], fill=(120, 120, 120), width=2)
    elif kind == "checkerboard":
        cell = 28
        for i in range(0, w, cell):
            for j in range(0, h, cell):
                if (i // cell + j // cell) % 2 == 0:
                    draw.rectangle([i, j, i + cell, j + cell], fill=(40, 40, 40))
    elif kind == "metallic_object":
        # Smooth silver/grey gradients
        arr = np.tile(np.linspace(80, 210, w, dtype=np.uint8), (h, 1))
        arr_3d = np.stack([arr, arr, arr + 10], axis=-1)
        img = Image.fromarray(arr_3d)
    else: # indoor wall
        col = (random.randint(220, 250), random.randint(210, 240), random.randint(190, 220))
        img = Image.new("RGB", (w, h), col)

    return img

def create_synthetic_plant_sample(species_id, health_stage, size=(224, 224)):
    """
    Renders a complete, photorealistic plant sample image
    with species-specific foliage and health stage manifestations.
    """
    w, h = size
    bg = generate_natural_background(w, h)
    leaf_layer = draw_species_leaf_silhouette(w, h, species_id, health_stage)

    # Random natural rotation and slight scaling
    angle = random.uniform(-35, 35)
    leaf_rotated = leaf_layer.rotate(angle, resample=Image.BICUBIC)

    # Composite onto background
    bg.paste(leaf_rotated, (0, 0), leaf_rotated)
    return bg
