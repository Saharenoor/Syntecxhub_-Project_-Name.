import cv2
import os
import argparse
import numpy as np

try:
    import face_recognition
    FACE_REC_AVAILABLE = True
except ImportError:
    FACE_REC_AVAILABLE = False

from utils import (
    load_embeddings,
    save_embeddings,
    get_face_detector,
    detect_faces_dnn,
    detect_faces_haar,
    draw_label,
    EXTRACTED_DIR,
    EMBEDDINGS_FILE,
)


def extract_and_register(image_path, auto_name=False, use_dnn=True):
    """
    Extract every face from *image_path*, display each crop,
    and ask the user for a name → save embedding.
    """
    if not os.path.exists(image_path):
        print(f"[ERROR] File not found: {image_path}")
        return

    frame = cv2.imread(image_path)
    if frame is None:
        print("[ERROR] Cannot read image.")
        return

    print(f"\n[INFO] Processing: {image_path}")

    net, layers = get_face_detector()
    if use_dnn and net is not None:
        boxes = detect_faces_dnn(frame, net, layers)
        method = "DNN"
    else:
        boxes = detect_faces_haar(frame)
        method = "Haar"

    print(f"[INFO] Method: {method}  |  Faces found: {len(boxes)}")

    if not boxes:
        print("[INFO] No faces detected.")
        return

    # Draw numbered overview and save
    overview = frame.copy()
    for i, (x, y, w, h) in enumerate(boxes):
        cv2.rectangle(overview, (x, y), (x+w, y+h), (0, 220, 0), 2)
        draw_label(overview, str(i+1), (x, y-5), (0, 220, 0))

    overview_path = os.path.join(EXTRACTED_DIR, "overview_extract.jpg")
    cv2.imwrite(overview_path, overview)
    print(f"[INFO] Overview image saved: {overview_path}")

    # Display
    cv2.imshow("All Detected Faces", overview)
    cv2.waitKey(1)

    known_db = load_embeddings()
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    print(f"\n[INFO] {len(boxes)} face(s) detected.")
    print("[INFO] For each face: enter a name to register, or ENTER to skip.\n")

    saved_count = 0

    for i, (x, y, w, h) in enumerate(boxes):
        crop = frame[y:y+h, x:x+w]
        crop_path = os.path.join(EXTRACTED_DIR, f"face_{i+1}_extracted.jpg")
        cv2.imwrite(crop_path, crop)

        # Show the crop window
        window_name = f"Face {i+1} of {len(boxes)}"
        cv2.imshow(window_name, crop)
        cv2.waitKey(1)

        print(f"--- Face {i+1} ---  crop: {crop_path}")

        if auto_name:
            name = f"person_{i+1}"
        else:
            name = input(
                f"  Name for Face {i+1} (ENTER=skip, q=quit): ").strip()

        cv2.destroyWindow(window_name)

        if not name:
            print("  Skipped.")
            continue
        if name.lower() == "q":
            break

        if not FACE_REC_AVAILABLE:
            print(
                "  [WARNING] face_recognition not available – cannot compute embedding.")
            # Still save the crop under the person's folder
            person_dir = os.path.join(EXTRACTED_DIR, name)
            os.makedirs(person_dir, exist_ok=True)
            dest = os.path.join(person_dir, f"face_{i+1}.jpg")
            cv2.imwrite(dest, crop)
            print(f"  Crop saved to: {dest}")
            saved_count += 1
            continue

        face_rgb = rgb[y:y+h, x:x+w]
        encodings = face_recognition.face_encodings(face_rgb)
        if not encodings:
            print("  [WARNING] Could not encode – try a clearer/larger face crop.")
            continue

        embedding = encodings[0].tolist()

        if name in known_db:
            action = input(
                f"  '{name}' exists ({len(known_db[name])} embedding(s)). "
                "(a)Add / (r)Replace / (s)Skip: "
            ).strip().lower()
            if action == "a":
                known_db[name].append(embedding)
            elif action == "r":
                known_db[name] = [embedding]
            else:
                print("  Skipped.")
                continue
        else:
            known_db[name] = [embedding]
            print(f"  Registered '{name}'.")

        save_embeddings(known_db)
        saved_count += 1

        # Save named crop
        person_dir = os.path.join(EXTRACTED_DIR, name)
        os.makedirs(person_dir, exist_ok=True)
        named_path = os.path.join(person_dir, f"face_{i+1}.jpg")
        cv2.imwrite(named_path, crop)
        print(f"  Crop saved: {named_path}")

    cv2.destroyAllWindows()
    print(f"\n[DONE] {saved_count} face(s) registered.")
    print(f"[INFO] Database path : {EMBEDDINGS_FILE}")
    print(f"[INFO] Total people  : {len(load_embeddings())}")


# ── CLI ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Extract faces from an image and optionally register them."
    )
    parser.add_argument("--image",  "-i", required=False,
                        help="Path to input image")
    parser.add_argument("--haar",         action="store_true",
                        help="Force Haar cascade (skip DNN)")
    args = parser.parse_args()

    if args.image:
        extract_and_register(args.image, use_dnn=not args.haar)
    else:
        # Interactive
        print("=" * 60)
        print("  FACE EXTRACTION & REGISTRATION")
        print("=" * 60)
        path = input("\nEnter image path: ").strip()
        extract_and_register(path, use_dnn=not args.haar)


if __name__ == "__main__":
    main()
