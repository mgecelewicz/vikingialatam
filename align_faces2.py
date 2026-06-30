import cv2
import numpy as np

img_base = cv2.imread('assets/true-hero-final.jpg')
img_new = cv2.imread('assets/viking_hover_eyes_closed.jpg')

gray_base = cv2.cvtColor(img_base, cv2.COLOR_BGR2GRAY)
gray_new = cv2.cvtColor(img_new, cv2.COLOR_BGR2GRAY)

orb = cv2.ORB_create(nfeatures=5000)
kp1, des1 = orb.detectAndCompute(gray_new, None)
kp2, des2 = orb.detectAndCompute(gray_base, None)

bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
matches = bf.match(des1, des2)
matches = sorted(matches, key=lambda x: x.distance)

good_matches = matches[:100]

src_pts = np.float32([kp1[m.queryIdx].pt for m in good_matches]).reshape(-1, 1, 2)
dst_pts = np.float32([kp2[m.trainIdx].pt for m in good_matches]).reshape(-1, 1, 2)

# Estimate partial affine (translation + rotation + scale)
M, inliers = cv2.estimateAffinePartial2D(src_pts, dst_pts, method=cv2.RANSAC, ransacReprojThreshold=3.0)

h, w, _ = img_base.shape
aligned_img = cv2.warpAffine(img_new, M, (w, h), borderValue=(0,0,0))

cv2.imwrite('assets/viking_hover_eyes_closed_aligned_rigid.jpg', aligned_img)
print("Saved viking_hover_eyes_closed_aligned_rigid.jpg")
