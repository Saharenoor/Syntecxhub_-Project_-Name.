import cv2
import numpy as np
from deepface import DeepFace
from pathlib import Path
import pickle
import os
import argparse
from PIL import Image, ImageDraw

# Download cascade


def download_cascade():
    if not os.path.exists("haarcascade_frontalface_default.xml"):
        import urllib.request
        url = "https://raw.githubusercontent.com/opencv/opencv/master/data/haarcascades/haarcascade_frontalface_default.xml"
        urllib.request.urlretrieve(url, "haarcascade_frontalface_default.xml")


KNOWN_EMBEDDINGS_PATH = "known_faces_deep.pkl"


def load_known():
    if os.path.exists(KNOWN_EMBEDDINGS_PATH):
        with open(KNOWN_EMBEDDINGS_PATH, 'rb') as f:
            return pickle.load(f)
    return {"encodings": [], "names": []}


def save_known(encodings, names):
    data = {"encodings": encodings, "names": names}
    with open(KNOWN_EMBEDDINGS_PATH, 'wb') as f:
        pickle.dump(data, f)


def register_face(name, image_path):
    download_cascade()
    img = cv2.imread(image_path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier("haarcascade_frontalface_default.xml")
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    if len(faces) == 0:
        print("❌ No face detected!")
        return

    # Get embedding using DeepFace
    embedding = DeepFace.represent(
        img_path=image_path, model_name="VGG-Face")[0]["embedding"]

    known_encodings, known_names = load_known()
    known_encodings.append(embedding)
    known_names.append(name)
    save_known(known_encodings, known_names)
    print(f"✅ {name} registered!")


def process_image(image_path):
    download_cascade()
    known_encodings, known_names = load_known()

    img = cv2.imread(image_path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier("haarcascade_frontalface_default.xml")
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    pil_img = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    draw = ImageDraw.Draw(pil_img)

    Path("output").mkdir(exist_ok=True)

    for (x, y, w, h), i in zip(faces, range(len(faces))):
        face_crop = img[y:y+h, x:x+w]
        cv2.imwrite(
            f"output/cropped_face_{i}_{Path(image_path).stem}.jpg", face_crop)

        # Recognize
        name = "Unknown"
        best_match = float('inf')

        try:
            face_embedding = DeepFace.represent(img_path=image_path,
                                                target_img_path=image_path,
                                                detector_backend='opencv',
                                                enforce_detection=False,
                                                model_name="VGG-Face")[0]["embedding"]

            for enc, known_name in zip(known_encodings, known_names):
                dist = np.linalg.norm(np.array(face_embedding) - np.array(enc))
                if dist < best_match and dist < 0.4:  # Threshold
                    best_match = dist
                    name = known_name
        except:
            pass

        # Draw
        color = "green" if name != "Unknown" else "red"
        draw.rectangle(((x, y), (x+w, y+h)), outline=color, width=3)
        draw.text((x, y-30), name, fill=color)

    result_path = f"output/recognized_{Path(image_path).stem}.jpg"
    pil_img.save(result_path)
    print(f"✅ {image_path} → {len(faces)} faces → {result_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--register", "-r",
                        help="Register: --register 'Noor' photo.jpg")
    parser.add_argument("--image", "-i", help="Process: --image test.jpg")
    parser.add_argument("--folder", "-f", help="Folder: --folder photos/")
    args = parser.parse_args()

    if args.register:
        name, img = args.register.split(maxsplit=1)
        register_face(name, img)
    elif args.image:
        process_image(args.image)
    elif args.folder:
        for img in Path(args.folder).glob("*.[jJ][pP][gG]"):
            process_image(str(img))
    else:
        print("python face_recognizer_opencv.py --register 'Noor' noor.jpg")
        print("python face_recognizer_opencv.py --image test.jpg")


if __name__ == "__main__":
    main()
