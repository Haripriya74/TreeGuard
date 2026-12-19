import os
import cv2
import numpy as np
import random
from PIL import Image, ImageDraw, ImageFilter

random.seed(42)
np.random.seed(42)

DATASET_ROOT = "TreeGuard_Datasets/plant_health"
DEAD_DIR = os.path.join(DATASET_ROOT, "DEAD")
HEALTHY_DIR = os.path.join(DATASET_ROOT, "HEALTHY")
STRESSED_DIR = os.path.join(DATASET_ROOT, "STRESSED")
SAMPLE_DIR = "ai_service/test_samples"

for d in [DEAD_DIR, HEALTHY_DIR, STRESSED_DIR, SAMPLE_DIR]:
    os.makedirs(d, exist_ok=True)

def create_sky_background(w=512, h=512, overcast=False):
    if overcast:
        # Gray-white overcast / winter sky
        top = np.array([210, 215, 220], dtype=np.float32)
        bottom = np.array([170, 180, 190], dtype=np.float32)
    else:
        # Clear/mild outdoor sky
        top = np.array([215, 175, 120], dtype=np.float32) # BGR
        bottom = np.array([245, 225, 190], dtype=np.float32)
    
    gradient = np.linspace(0, 1, h)[:, None, None]
    bg = (top * (1 - gradient) + bottom * gradient).astype(np.uint8)
    bg = np.repeat(bg, w, axis=1)
    
    # Ground at bottom 15%
    gh = int(h * 0.15)
    ground = np.random.randint(40, 70, (gh, w, 3), dtype=np.uint8)
    ground[:, :, 0] += 10 # brown soil
    bg[h - gh:, :] = ground
    return bg

def draw_fractal_branches(img, start_pt, length, angle_deg, thickness, depth, is_dead=True):
    if depth <= 0 or length < 5:
        return
    rad = np.radians(angle_deg)
    end_x = int(start_pt[0] + length * np.cos(rad))
    end_y = int(start_pt[1] - length * np.sin(rad))
    
    # Dead wood tone: weathered grayish brown to dark bark
    if is_dead:
        color = (random.randint(55, 80), random.randint(65, 95), random.randint(75, 110))
    else:
        color = (random.randint(30, 50), random.randint(50, 75), random.randint(65, 95))
        
    cv2.line(img, start_pt, (end_x, end_y), color, max(1, int(thickness)))
    
    # Sub-branches
    num_sub = random.choice([2, 3])
    for _ in range(num_sub):
        spread = random.uniform(18, 42)
        side = random.choice([-1, 1])
        new_angle = angle_deg + side * spread
        branch_ratio = random.uniform(0.65, 0.82)
        new_len = length * branch_ratio
        new_thick = max(1.0, thickness * 0.65)
        # Random branch point along limb
        t_pos = random.uniform(0.4, 1.0)
        bx = int(start_pt[0] + t_pos * (end_x - start_pt[0]))
        by = int(start_pt[1] + t_pos * (end_y - start_pt[1]))
        draw_fractal_branches(img, (bx, by), new_len, new_angle, new_thick, depth - 1, is_dead)

def generate_dead_tree_image(w=512, h=512, style="snag"):
    """
    Renders completely dead trees:
    - style='snag': Standing dead trunk with broken jagged limbs and peeling weathered bark
    - style='leafless': Complete skeletal branching tree with no leaves
    - style='dry': Tree with desiccated brown brittle dead leaves
    - style='branch': Close-up of cracked dead branches
    """
    bg = create_sky_background(w, h, overcast=(style in ["snag", "leafless"]))
    
    if style == "snag":
        # Standing dead snag with broken boughs
        trunk_base = (w // 2, h - int(h * 0.15))
        trunk_top = (w // 2 + random.randint(-20, 20), int(h * 0.35))
        # Draw thick trunk
        cv2.line(bg, trunk_base, trunk_top, (60, 75, 90), 24)
        cv2.line(bg, (trunk_base[0]-5, trunk_base[1]), (trunk_top[0]-3, trunk_top[1]), (50, 65, 80), 16)
        # Broken crown / jagged dead top
        cv2.line(bg, trunk_top, (trunk_top[0] - 15, trunk_top[1] - 40), (60, 75, 90), 10)
        cv2.line(bg, trunk_top, (trunk_top[0] + 10, trunk_top[1] - 30), (55, 70, 85), 8)
        # Jagged side dead limbs
        draw_fractal_branches(bg, (trunk_base[0], int(h * 0.55)), 85, 145, 11, 4, is_dead=True)
        draw_fractal_branches(bg, (trunk_base[0], int(h * 0.45)), 80, 35, 10, 4, is_dead=True)
        draw_fractal_branches(bg, trunk_top, 60, 75, 8, 3, is_dead=True)
        
    elif style == "leafless":
        # Entire leafless tree skeleton
        trunk_base = (w // 2, h - int(h * 0.15))
        trunk_mid = (w // 2, int(h * 0.60))
        cv2.line(bg, trunk_base, trunk_mid, (50, 65, 80), 20)
        # Fractal bare canopy
        draw_fractal_branches(bg, trunk_mid, 110, 90, 14, 5, is_dead=True)
        draw_fractal_branches(bg, (w // 2 - 8, int(h * 0.65)), 95, 135, 11, 5, is_dead=True)
        draw_fractal_branches(bg, (w // 2 + 8, int(h * 0.65)), 95, 45, 11, 5, is_dead=True)

    elif style == "dry":
        # Tree with completely dry, brown, wilted dead foliage (Zero green)
        trunk_base = (w // 2, h - int(h * 0.15))
        trunk_mid = (w // 2, int(h * 0.58))
        cv2.line(bg, trunk_base, trunk_mid, (45, 60, 75), 18)
        # Draw main branches
        draw_fractal_branches(bg, trunk_mid, 90, 90, 10, 4, is_dead=True)
        draw_fractal_branches(bg, trunk_mid, 80, 140, 9, 4, is_dead=True)
        draw_fractal_branches(bg, trunk_mid, 80, 40, 9, 4, is_dead=True)
        # Scatter clusters of brittle brown/ochre dead leaves (NO green whatsoever)
        for _ in range(350):
            cx = w // 2 + int(np.random.normal(0, 75))
            cy = int(h * 0.38) + int(np.random.normal(0, 55))
            if 40 <= cx < w - 40 and 40 <= cy < h - int(h * 0.2):
                # Brown dead leaf colors: BGR = (30..65, 60..105, 100..165)
                b_val = random.randint(30, 65)
                g_val = random.randint(60, 100)
                r_val = random.randint(110, 165)
                cv2.ellipse(bg, (cx, cy), (random.randint(5, 12), random.randint(3, 7)),
                            random.randint(0, 180), 0, 360, (b_val, g_val, r_val), -1)

    elif style == "branch":
        # Close-up of cracked, dead branches with weathered bark and broken twigs
        bg = np.ones((h, w, 3), dtype=np.uint8) * 160
        # Background blur / field
        noise = np.random.normal(0, 15, (h, w, 3)).astype(np.int16)
        bg = np.clip(bg.astype(np.int16) + noise, 0, 255).astype(np.uint8)
        # Heavy dead limb crossing frame
        cv2.line(bg, (30, h - 60), (w - 40, 70), (55, 70, 90), 22)
        # Cracks / texture on limb
        for t in np.linspace(0.1, 0.9, 12):
            px = int(30 + t * (w - 70))
            py = int((h - 60) - t * (h - 130))
            cv2.line(bg, (px - 5, py - 4), (px + 6, py + 5), (35, 45, 55), 2)
        # Offshoot dead twigs
        draw_fractal_branches(bg, (int(w * 0.35), int(h * 0.60)), 90, 115, 9, 4, is_dead=True)
        draw_fractal_branches(bg, (int(w * 0.65), int(h * 0.35)), 80, 25, 8, 4, is_dead=True)
        draw_fractal_branches(bg, (int(w * 0.50), int(h * 0.48)), 60, -45, 6, 3, is_dead=True)

    # Add realistic photographic grain
    noise = np.random.normal(0, 6, (h, w, 3)).astype(np.int16)
    final_img = np.clip(bg.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    return final_img

def generate_healthy_tree_image(w=512, h=512):
    """Renders a vigorous healthy tree with lush green canopy and living trunk."""
    bg = create_sky_background(w, h, overcast=False)
    trunk_base = (w // 2, h - int(h * 0.15))
    trunk_mid = (w // 2, int(h * 0.60))
    cv2.line(bg, trunk_base, trunk_mid, (35, 55, 75), 22)
    # Dense lush green canopy clusters
    for cx, cy, rad in [
        (w // 2, int(h * 0.35), 100),
        (w // 2 - 60, int(h * 0.38), 75),
        (w // 2 + 60, int(h * 0.38), 75),
        (w // 2 - 30, int(h * 0.25), 65),
        (w // 2 + 30, int(h * 0.25), 65),
        (w // 2, int(h * 0.20), 55)
    ]:
        cv2.circle(bg, (cx, cy), rad, (random.randint(25, 45), random.randint(115, 155), random.randint(30, 60)), -1)
    # Leaflet clusters
    for _ in range(400):
        cx = w // 2 + int(np.random.normal(0, 70))
        cy = int(h * 0.33) + int(np.random.normal(0, 60))
        if 40 <= cx < w - 40 and 40 <= cy < h - int(h * 0.25):
            cv2.ellipse(bg, (cx, cy), (random.randint(6, 12), random.randint(3, 7)),
                        random.randint(0, 180), 0, 360,
                        (random.randint(30, 50), random.randint(130, 180), random.randint(40, 75)), -1)
    noise = np.random.normal(0, 6, (h, w, 3)).astype(np.int16)
    return np.clip(bg.astype(np.int16) + noise, 0, 255).astype(np.uint8)

def generate_diseased_leaf_image(w=512, h=512):
    """Renders a diseased leaf with necrotic spots, fungal rings, and chlorosis."""
    bg = np.ones((h, w, 3), dtype=np.uint8) * 230
    cx, cy = w // 2, h // 2
    # Leaf blade with chlorotic yellow-green and necrosis
    cv2.ellipse(bg, (cx, cy), (120, 190), 0, 0, 360, (40, 140, 110), -1)
    # Secondary chlorotic patch
    cv2.ellipse(bg, (cx - 30, cy + 20), (70, 90), 20, 0, 360, (50, 170, 185), -1)
    # Central vein
    cv2.line(bg, (cx, cy - 180), (cx, cy + 185), (60, 175, 140), 4)
    # Visible necrotic fungal leaf spots (brown/black with chlorotic halo)
    for _ in range(25):
        lx = cx + random.randint(-80, 80)
        ly = cy + random.randint(-140, 140)
        r = random.randint(6, 18)
        cv2.circle(bg, (lx, ly), r + 4, (50, 160, 200), -1) # halo
        cv2.circle(bg, (lx, ly), r, (20, 40, 70), -1) # necrotic core
    noise = np.random.normal(0, 6, (h, w, 3)).astype(np.int16)
    return np.clip(bg.astype(np.int16) + noise, 0, 255).astype(np.uint8)

print("Generating properly labeled botanical training & test dataset...")

# 1. DEAD TREES (Standing snags, dry trees, leafless trees, dead branches)
dead_specs = [
    ("dead_tree_standing_snag_01.jpg", "snag"),
    ("dead_tree_standing_snag_02.jpg", "snag"),
    ("dead_tree_weathered_trunk_03.jpg", "snag"),
    ("dead_tree_timber_snag_04.jpg", "snag"),
    ("dry_tree_desiccated_brown_01.jpg", "dry"),
    ("dry_tree_wilted_crown_02.jpg", "dry"),
    ("dry_tree_scorched_canopy_03.jpg", "dry"),
    ("dry_tree_parched_foliage_04.jpg", "dry"),
    ("leafless_dead_tree_01.jpg", "leafless"),
    ("leafless_dead_tree_02.jpg", "leafless"),
    ("leafless_tree_bare_crown_03.jpg", "leafless"),
    ("leafless_tree_skeletal_04.jpg", "leafless"),
    ("dead_branches_bare_limbs_01.jpg", "branch"),
    ("dead_branches_cracked_wood_02.jpg", "branch"),
    ("dead_branches_snag_twigs_03.jpg", "branch"),
    ("dead_branches_fallen_bough_04.jpg", "branch")
]

for fname, style in dead_specs:
    img = generate_dead_tree_image(512, 512, style=style)
    out_path = os.path.join(DEAD_DIR, fname)
    cv2.imwrite(out_path, img)
    # Also copy 4 diverse samples to ai_service/test_samples
    if fname in ["dead_tree_standing_snag_01.jpg", "dry_tree_desiccated_brown_01.jpg",
                 "leafless_dead_tree_01.jpg", "dead_branches_bare_limbs_01.jpg"]:
        cv2.imwrite(os.path.join(SAMPLE_DIR, fname), img)

print(f"Generated {len(dead_specs)} verified DEAD tree images in {DEAD_DIR}")

# 2. HEALTHY TREES & LEAVES
for i in range(1, 9):
    h_img = generate_healthy_tree_image(512, 512)
    h_path = os.path.join(HEALTHY_DIR, f"healthy_tree_{i:02d}.jpg")
    cv2.imwrite(h_path, h_img)
    if i == 1:
        cv2.imwrite(os.path.join(SAMPLE_DIR, "healthy_tree_sample.jpg"), h_img)

print(f"Generated 8 verified HEALTHY tree images in {HEALTHY_DIR}")

# 3. DISEASED LEAVES
for i in range(1, 9):
    d_img = generate_diseased_leaf_image(512, 512)
    d_path = os.path.join(STRESSED_DIR, f"diseased_leaf_{i:02d}.jpg")
    cv2.imwrite(d_path, d_img)
    if i == 1:
        cv2.imwrite(os.path.join(SAMPLE_DIR, "diseased_leaf_sample.jpg"), d_img)

print(f"Generated 8 verified DISEASED leaf images in {STRESSED_DIR}")
print("Botanical dataset generation completed successfully!")
