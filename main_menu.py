import os
import sys


def banner():
    print("""
╔══════════════════════════════════════════════════════════════╗
║          FACE DETECTION & RECOGNITION SYSTEM                 ║
║          Console-Based  |  OpenCV + face_recognition         ║
╚══════════════════════════════════════════════════════════════╝
""")


def show_db_summary():
    """Quick summary of how many people are registered."""
    try:
        from utils import load_embeddings, EMBEDDINGS_FILE
        db = load_embeddings()
        print(f"  Database: {EMBEDDINGS_FILE}")
        print(f"  Registered people: {len(db)}")
        if db:
            names = ", ".join(sorted(db.keys())[:8])
            if len(db) > 8:
                names += f" … (+{len(db)-8} more)"
            print(f"  Names: {names}")
    except Exception:
        pass
    print()


def main():
    banner()
    show_db_summary()

    while True:
        print("─" * 50)
        print("MAIN MENU")
        print("─" * 50)
        print("  [1] First-time setup  (download models, install deps)")
        print()
        print("  ── REGISTRATION ──────────────────────────────────")
        print("  [2] Register / update faces  (single or group photo)")
        print("  [3] Extract faces from a photo  (crops + register)")
        print("  [4] List / delete registered people")
        print()
        print("  ── RECOGNITION ───────────────────────────────────")
        print("  [5] Recognise faces in an image")
        print("  [6] Recognise faces in a folder of images")
        print("  [7] Live webcam recognition")
        print("  [8] Recognise faces in a video file")
        print()
        print("  [0] Exit")
        print()

        choice = input("Enter choice: ").strip()

        if choice == "1":
            import setup
            setup.main()

        elif choice == "2":
            import register_faces
            register_faces.main()

        elif choice == "3":
            import extract_faces
            path = input("Enter image path: ").strip()
            extract_faces.extract_and_register(path)

        elif choice == "4":
            import register_faces
            print("\n  [a] List all  [b] Delete a person")
            sub = input("  Choose: ").strip().lower()
            if sub == "a":
                register_faces.list_registered()
            elif sub == "b":
                register_faces.delete_person()

        elif choice == "5":
            import recognize_faces
            path = input("Enter image path: ").strip()
            recognize_faces.process_image(path)

        elif choice == "6":
            import recognize_faces
            folder = input("Enter folder path: ").strip()
            if not os.path.isdir(folder):
                print("[ERROR] Folder not found.")
                continue
            exts = (".jpg", ".jpeg", ".png", ".bmp", ".webp")
            images = [os.path.join(folder, f) for f in os.listdir(folder)
                      if f.lower().endswith(exts)]
            if not images:
                print("[ERROR] No images found.")
                continue
            print(f"[INFO] Found {len(images)} images.")
            for img in images:
                recognize_faces.process_image(img, show=False)
            print("\n[DONE] All images processed.")

        elif choice == "7":
            import recognize_faces
            recognize_faces.process_video(video_source=0)

        elif choice == "8":
            import recognize_faces
            path = input("Enter video path: ").strip()
            save = input(
                "Save annotated output? [y/n]: ").strip().lower() == "y"
            recognize_faces.process_video(video_source=path, save_output=save)

        elif choice == "0":
            print("\nGoodbye!\n")
            break

        else:
            print("[ERROR] Invalid choice, try again.")

        print()
        input("Press ENTER to return to main menu…")
        print()
        banner()
        show_db_summary()


if __name__ == "__main__":
    main()
