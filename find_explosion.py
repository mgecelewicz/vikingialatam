import cv2
import glob
import numpy as np

images = glob.glob("temp_explosion/*.jpg")
images.sort()

scores = []
for idx, img_path in enumerate(images):
    img = cv2.imread(img_path)
    # Convert to HSV to find cyan and gold
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    
    # Gold: H around 15-30, S>100, V>150
    lower_gold = np.array([15, 100, 150])
    upper_gold = np.array([35, 255, 255])
    mask_gold = cv2.inRange(hsv, lower_gold, upper_gold)
    
    # Cyan: H around 80-100, S>100, V>150
    lower_cyan = np.array([80, 100, 150])
    upper_cyan = np.array([100, 255, 255])
    mask_cyan = cv2.inRange(hsv, lower_cyan, upper_cyan)
    
    # Total explosion pixels
    explosion_pixels = cv2.countNonZero(mask_gold) + cv2.countNonZero(mask_cyan)
    
    # Overall brightness
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    brightness = np.sum(gray)
    
    print(f"Frame {idx}: explosion pixels = {explosion_pixels}, brightness = {brightness}")
    scores.append((explosion_pixels, idx, img_path))

scores.sort(reverse=True)
print("Top 3 frames with explosion:")
for s in scores[:3]:
    print(s)
