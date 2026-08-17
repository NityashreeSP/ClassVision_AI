from database.db import SessionLocal
from database.models import Student

from utils.camera import capture_image
from utils.face_encoder import generate_embedding

db = SessionLocal()

print("===== Student Registration =====")

usn = input("USN: ").strip()
name = input("Name: ").strip()
branch = input("Branch: ").strip()
section = input("Section: ").strip()

# Capture image
image_path = capture_image(usn)

if image_path is None:
    print("Image capture failed!")
    exit()

# Generate embedding
embedding_path = generate_embedding(image_path, usn)

student = Student(
    usn=usn,
    name=name,
    branch=branch,
    section=section,
    image_path=image_path,
    embedding_path=embedding_path
)

db.add(student)
db.commit()

print("\nStudent Registered Successfully!")

db.close()