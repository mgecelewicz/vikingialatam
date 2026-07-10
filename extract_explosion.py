import cv2
import os

video_path = 'assets/FINAL_scrub.mp4'
cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print("Error opening video stream or file")
    exit()

fps = cap.get(cv2.CAP_PROP_FPS)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print(f"Total frames: {total_frames}, FPS: {fps}")

# We'll extract frames from the middle to end where explosion might be
os.makedirs("temp_explosion", exist_ok=True)

# Let's extract 10 frames around the middle of the video
start_frame = int(total_frames * 0.4)
end_frame = int(total_frames * 0.7)
step = (end_frame - start_frame) // 10

frame_idx = 0
current_frame = start_frame
while current_frame < end_frame:
    cap.set(cv2.CAP_PROP_POS_FRAMES, current_frame)
    ret, frame = cap.read()
    if ret:
        cv2.imwrite(f"temp_explosion/frame_{frame_idx:02d}.jpg", frame)
        print(f"Saved temp_explosion/frame_{frame_idx:02d}.jpg")
    current_frame += step
    frame_idx += 1

cap.release()
