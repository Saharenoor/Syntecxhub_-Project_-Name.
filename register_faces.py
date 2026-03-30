import cv2
import os
import sys
import numpy as np

try:
    import face_recognition
    FACE_REC_AVAILABLE = True
except ImportError:
    FACE_REC_AVAILABLE = False
    print("[WARNING] face_recognition not found – embeddings cannot be computed.")

from utils import (
    load_embeddings,
    save_embeddings,
    get_face_detector,
    detect_faces_dnn,
    detect_faces_haar,
    draw_label,
    EMBEDDINGS_FILE,
    EXTRACTED_DIR,
)


# ── helpers ──────────────────────────────────────────────────────────────────

def show_faces(frame, boxes):
    """Show each detected face in its own numbered window."""
    for i, (x, y, w, h) in enumerate(boxes):
        crop = frame[y:y+h, x:x+w].copy()
        cv2.imshow(f"Face {i+1}", crop)
    cv2.waitKey(1)


def register_from_image(image_path, use_dnn=True):
    """Detect faces in *image_path* and interactively register each one."""
    if not os.path.exists(image_path):
        print(f"[ERROR] File not found: {image_path}")
        return

    frame = cv2.imread(image_path)
    if frame is None:
        print("[ERROR] Could not read image.")
        return

    net, layers = get_face_detector()
    if use_dnn and net is not None:
        boxes = detect_faces_dnn(frame, net, layers)
        method = "DNN"
    else:
        boxes = detect_faces_haar(frame)
        method = "Haar"

    print(f"\n[INFO] Detection method : {method}")
    print(f"[INFO] Faces detected   : {len(boxes)}")

    if not boxes:
        print("[INFO] No faces found. Try a different image or adjust thresholds.")
        return

    # Annotate overview
    overview = frame.copy()
    for i, (x, y, w, h) in enumerate(boxes):
        cv2.rectangle(overview, (x, y), (x+w, y+h), (0, 255, 0), 2)
        draw_label(overview, str(i+1), (x, y-5), (0, 255, 0))

    # Save + show overview
    overview_path = os.path.join(EXTRACTED_DIR, "overview_register.jpg")
    cv2.imwrite(overview_path, overview)
    print(f"[INFO] Overview saved to: {overview_path}")
    cv2.imshow("Detected Faces (numbered)", overview)
    print("[INFO] Review the window, then come back to this terminal.")
    cv2.waitKey(1)

    # Show individual crops
    show_faces(frame, boxes)

    known_db = load_embeddings()
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    registered = 0

    print("\n[INFO] For each detected face you can:")
    print("       - Enter a name to register it")
    print("       - Press ENTER to skip")
    print("       - Type 'q' to quit registration\n")

    for i, (x, y, w, h) in enumerate(boxes):
        print(f"--- Face {i+1} of {len(boxes)} ---")

        # Save individual crop
        crop = frame[y:y+h, x:x+w]
        crop_path = os.path.join(EXTRACTED_DIR, f"face_{i+1}_register.jpg")
        cv2.imwrite(crop_path, crop)
        print(f"    Crop saved: {crop_path}")

        name = input(
            f"    Enter name for Face {i+1} (ENTER=skip, q=quit): ").strip()
        if name.lower() == "q":
            break
        if not name:
            print("    Skipped.")
            continue

        if not FACE_REC_AVAILABLE:
            print(
                "    [WARNING] face_recognition unavailable – skipping embedding.")
            continue

        face_rgb = rgb[y:y+h, x:x+w]
        encodings = face_recognition.face_encodings(face_rgb)
        if not encodings:
            print(
                "    [WARNING] Could not compute embedding for this crop. Skipping.")
            continue

        embedding = encodings[0].tolist()

        if name in known_db:
            print(
                f"    '{name}' already exists ({len(known_db[name])} embedding(s)).")
            action = input(
                "    (a) Add another embedding  (r) Replace  (s) Skip: ").strip().lower()
            if action == "a":
                known_db[name].append(embedding)
                print(
                    f"    Added embedding #{len(known_db[name])} for '{name}'.")
            elif action == "r":
                known_db[name] = [embedding]
                print(f"    Replaced embeddings for '{name}'.")
            else:
                print("    Skipped.")
                continue
        else:
            known_db[name] = [embedding]
            print(f"    Registered new person: '{name}'.")

        save_embeddings(known_db)
        registered += 1

    cv2.destroyAllWindows()
    print(f"\n[DONE] {registered} face(s) registered/updated.")
    print(f"[INFO] Database: {EMBEDDINGS_FILE}")
    print(f"[INFO] Total people in DB: {len(load_embeddings())}")


def register_from_webcam():
    """Capture a frame from the webcam and register faces in it."""
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Cannot open webcam.")
        return

    print("[INFO] Webcam open. Press SPACE to capture, Q to quit.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        cv2.imshow("Webcam – press SPACE to capture", frame)
        key = cv2.waitKey(1) & 0xFF
        if key == ord(" "):
            capture_path = os.path.join(EXTRACTED_DIR, "webcam_capture.jpg")
            cv2.imwrite(capture_path, frame)
            print(f"[INFO] Captured: {capture_path}")
            break
        elif key == ord("q"):
            cap.release()
            cv2.destroyAllWindows()
            return

    cap.release()
    cv2.destroyAllWindows()
    register_from_image(capture_path)


def list_registered():
    """Print all registered people and how many embeddings each has."""
    db = load_embeddings()
    if not db:
        print("[INFO] No people registered yet.")
        return
    print("\n[INFO] Registered people:")
    print(f"  {'Name':<25} Embeddings")
    print("  " + "-"*35)
    for name, embs in sorted(db.items()):
        print(f"  {name:<25} {len(embs)}")
    print(f"\n  Total: {len(db)} people\n")


def delete_person():
    """Remove a person from the database."""
    db = load_embeddings()
    if not db:
        print("[INFO] Database is empty.")
        return
    list_registered()
    name = input("Enter the name to delete (ENTER=cancel): ").strip()
    if not name:
        return
    if name not in db:
        print(f"[ERROR] '{name}' not found in database.")
        return
    confirm = input(f"Delete '{name}'? [y/n]: ").strip().lower()
    if confirm == "y":
        del db[name]
        save_embeddings(db)
        print(f"[INFO] '{name}' removed.")
    else:
        print("Cancelled.")


# ── CLI ──────────────────────────────────────────────────────────────────────

def main():
    print("=" * 60)
    print("  FACE REGISTRATION TOOL")
    print("=" * 60)
    print("\nOptions:")
    print("  1. Register faces from an image file")
    print("  2. Register faces from a group / multi-person photo")
    print("  3. Register from webcam (capture & register)")
    print("  4. List registered people")
    print("  5. Delete a person")
    print("  6. Exit")
    print()

    choice = input("Enter choice [1-6]: ").strip()

    if choice in ("1", "2"):
        path = input("Enter image path: ").strip()
        register_from_image(path)
    elif choice == "3":
        register_from_webcam()
    elif choice == "4":
        list_registered()
    elif choice == "5":
        delete_person()
    elif choice == "6":
        print("Goodbye!")
    else:
        print("[ERROR] Invalid choice.")


if __name__ == "__main__":
    main()
