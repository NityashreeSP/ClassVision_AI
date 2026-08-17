from database.db import SessionLocal
from database.models import Student

db = SessionLocal()

students = db.query(Student).all()

if not students:
    print("No students found!")
else:
    for s in students:
        print(
            f"ID: {s.id}, "
            f"USN: {s.usn}, "
            f"Name: {s.name}"
        )

db.close()