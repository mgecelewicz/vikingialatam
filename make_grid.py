import cv2
import numpy as np

img = cv2.imread("assets/mobile-hero-viking-hq.webp")
h, w, c = img.shape
grid_img = img.copy()

# Draw vertical lines every 5%
for i in range(1, 20):
    x = int(w * (i / 20.0))
    cv2.line(grid_img, (x, 0), (x, h), (0, 255, 0), 2)
    cv2.putText(grid_img, f"{i*5}%", (x + 5, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

# Draw horizontal lines every 5%
for i in range(1, 20):
    y = int(h * (i / 20.0))
    cv2.line(grid_img, (0, y), (w, y), (0, 255, 0), 2)
    cv2.putText(grid_img, f"{i*5}%", (10, y - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

cv2.imwrite("assets/viking_grid.webp", grid_img)
print("Saved assets/viking_grid.webp with grid")
