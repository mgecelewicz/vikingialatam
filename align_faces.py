import cv2
import numpy as np

# Load images
img_base = cv2.imread('assets/true-hero-final.jpg')
img_new = cv2.imread('assets/viking_hover_eyes_closed.jpg')

# Convert to grayscale
gray_base = cv2.cvtColor(img_base, cv2.COLOR_BGR2GRAY)
gray_new = cv2.cvtColor(img_new, cv2.COLOR_BGR2GRAY)

# ORB detector
orb = cv2.ORB_create(nfeatures=5000)
kp1, des1 = orb.detectAndCompute(gray_new, None)
kp2, des2 = orb.detectAndCompute(gray_base, None)

# Match features
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
matches = bf.match(des1, des2)
matches = sorted(matches, key=lambda x: x.distance)

# Keep best matches
good_matches = matches[:50]

# Extract locations
src_pts = np.float32([kp1[m.queryIdx].pt for m in good_matches]).reshape(-1, 1, 2)
dst_pts = np.float32([kp2[m.trainIdx].pt for m in good_matches]).reshape(-1, 1, 2)

# Find homography
M, mask = cv2.findHomography(src_pts, dst_pts, cv2.RANSAC, 5.0)

# Warp new image to match base image dimensions and alignment
h, w, _ = img_base.shape
aligned_img = cv2.warpPerspective(img_new, M, (w, h))

# Save aligned image
cv2.imwrite('assets/viking_hover_eyes_closed_aligned.jpg', aligned_img)
print("Alignment complete! Saved as viking_hover_eyes_closed_aligned.jpg")
