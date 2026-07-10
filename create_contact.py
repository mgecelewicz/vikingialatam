import cv2
import glob
import os

images = glob.glob("temp_explosion/*.jpg")
images.sort()

thumbs = []
for img_path in images:
    img = cv2.imread(img_path)
    img_resized = cv2.resize(img, (320, 180))
    # add text label
    cv2.putText(img_resized, os.path.basename(img_path), (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
    thumbs.append(img_resized)

if len(thumbs) >= 12:
    row1 = cv2.hconcat(thumbs[0:4])
    row2 = cv2.hconcat(thumbs[4:8])
    row3 = cv2.hconcat(thumbs[8:12])
    grid = cv2.vconcat([row1, row2, row3])
    cv2.imwrite("temp_explosion/contact.jpg", grid)
    print("Created temp_explosion/contact.jpg")
