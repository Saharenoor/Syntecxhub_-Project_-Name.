import cv2
import os
import sys
import json
import numpy as np

# Try importing face_recognition
try:
    import face_recognition
    FACE_REC_AVAILABLE = True
except ImportError:
    FACE_REC_AVAILABLE = False
    print("[WARNING] face_recognition library not found. Using OpenCV-only mode (detection only).")

from utils import (
    load_embeddings,
    save_embeddings,
    get_face_detector,
    detect_faces_dnn,
    detect_faces_haar,
    draw_label,
    EMBEDDINGS_FILE,
    OUTPUT_DIR,
    EXTRACTED_DIR,
)

# ── Cosine similarity ────────────────────────────────────────────────────────


def cosine_similarity(a, b):
    a, b = np.array(a), np.array(b)
    denom = np.linalg.norm(a) * np.linalg.norm(b)
    if denom == 0:
        return 0.0
    return float(np.dot(a, b) / denom)


def identify_face(embedding, known_db, threshold=0.55):
    """Return (name, similarity) for the closest match, or ('Unknown', score)."""
    best_name = "Unknown"
    best_sim = 0.0
    for name, embeddings_list in known_db.items():
        for known_emb in embeddings_list:
            sim = cosine_similarity(embedding, known_emb)
            if sim > best_sim:
                best_sim = sim
                best_name = name
    if best_sim < threshold:
        return "Unknown", best_sim
    return best_name, best_sim


# ── Core processing ──────────────────────────────────────────────────────────

def process_image(image_path, use_dnn=True, save_output=True, show=True):
    """Detect and recognise faces in a single image."""
    if not os.path.exists(image_path):
        print(f"[ERROR] File not found: {image_path}")
        return

    print(f"\n[INFO] Processing: {image_path}")
    frame = cv2.imread(image_path)
    if frame is None:
        print("[ERROR] Could not read image.")
        return

    known_db = load_embeddings()
    net, layers = get_face_detector()

    # Detect
    if use_dnn and net is not None:
        boxes = detect_faces_dnn(frame, net, layers)
        method = "DNN"
    else:
        boxes = detect_faces_haar(frame)
        method = "Haar"

    print(f"[INFO] Detection method: {method}")
    print(f"[INFO] Faces found: {len(boxes)}")

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = []

    for i, (x, y, w, h) in enumerate(boxes):
        face_img = frame[y:y+h, x:x+w]
        name, sim = "Unknown", 0.0

        if FACE_REC_AVAILABLE and known_db:
            face_rgb = rgb[y:y+h, x:x+w]
            encs = face_recognition.face_encodings(face_rgb)
            if encs:
                name, sim = identify_face(encs[0].tolist(), known_db)

        label = f"{name} ({sim:.2f})" if name != "Unknown" else "Unknown"
        color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
        cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
        draw_label(frame, label, (x, y - 5), color)

        # Save extracted face
        fname = f"face_{i+1}_{name}.jpg"
        fpath = os.path.join(EXTRACTED_DIR, fname)
        cv2.imwrite(fpath, face_img)

        results.append({"id": i+1, "name": name, "similarity": round(sim, 4),
                        "bbox": [x, y, w, h], "extracted": fpath})
        print(f"  Face {i+1}: {label}  → saved {fpath}")

    # Save annotated output
    if save_output:
        base = os.path.basename(image_path)
        out_path = os.path.join(OUTPUT_DIR, f"annotated_{base}")
        cv2.imwrite(out_path, frame)
        print(f"[INFO] Annotated image saved: {out_path}")

    if show:
        cv2.imshow("Face Recognition", frame)
        print("[INFO] Press any key to close the window.")
        cv2.waitKey(0)
        cv2.destroyAllWindows()

    return results


def process_video(video_source=0, use_dnn=True, save_output=False):
    """Detect and recognise faces in a video / webcam stream."""
    known_db = load_embeddings()
    net, layers = get_face_detector()

    cap = cv2.VideoCapture(video_source)
    if not cap.isOpened():
        print(f"[ERROR] Cannot open video source: {video_source}")
        return

    # Writer (optional)
    writer = None
    if save_output and isinstance(video_source, str):
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        h_ = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        out_p = os.path.join(OUTPUT_DIR, "annotated_video.mp4")
        writer = cv2.VideoWriter(out_p, fourcc, fps, (w, h_))

    print("[INFO] Starting video. Press Q to quit.")
    frame_count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        frame_count += 1

        # Process every other frame for speed
        if frame_count % 2 != 0:
            continue

        if use_dnn and net is not None:
            boxes = detect_faces_dnn(frame, net, layers)
        else:
            boxes = detect_faces_haar(frame)

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        for x, y, w, h in boxes:
            name, sim = "Unknown", 0.0
            if FACE_REC_AVAILABLE and known_db:
                face_rgb = rgb[y:y+h, x:x+w]
                encs = face_recognition.face_encodings(face_rgb)
                if encs:
                    name, sim = identify_face(encs[0].tolist(), known_db)

            label = f"{name} ({sim:.2f})" if name != "Unknown" else "Unknown"
            color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
            cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
            draw_label(frame, label, (x, y - 5), color)

        if writer:
            writer.write(frame)

        cv2.imshow("Face Recognition - Live", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    cap.release()
    if writer:
        writer.release()
    cv2.destroyAllWindows()
    print("[INFO] Video processing done.")


# ── CLI ──────────────────────────────────────────────────────────────────────

def main():
    print("=" * 60)
    print("  FACE DETECTION & RECOGNITION SYSTEM")
    print("=" * 60)
    print("\nOptions:")
    print("  1. Process a single image")
    print("  2. Process a folder of images")
    print("  3. Live webcam recognition")
    print("  4. Process a video file")
    print("  5. Exit")
    print()

    choice = input("Enter choice [1-5]: ").strip()

    if choice == "1":
        path = input("Enter image path: ").strip()
        process_image(path)

    elif choice == "2":
        folder = input("Enter folder path: ").strip()
        if not os.path.isdir(folder):
            print("[ERROR] Folder not found.")
            return
        exts = (".jpg", ".jpeg", ".png", ".bmp", ".webp")
        images = [os.path.join(folder, f) for f in os.listdir(folder)
                  if f.lower().endswith(exts)]
        if not images:
            print("[ERROR] No images found in folder.")
            return
        print(f"[INFO] Found {len(images)} images.")
        for img in images:
            process_image(img, show=False)
        print("\n[DONE] All images processed.")

    elif choice == "3":
        process_video(video_source=0)

    elif choice == "4":
        path = input("Enter video path: ").strip()
        save = input("Save annotated output? [y/n]: ").strip().lower() == "y"
        process_video(video_source=path, save_output=save)

    elif choice == "5":
        print("Goodbye!")
    else:
        print("[ERROR] Invalid choice.")


if __name__ == "__main__":
    main()
