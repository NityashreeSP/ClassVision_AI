from database.db import SessionLocal
from database.models import Attendance

db = SessionLocal()

records = db.query(Attendance).all()

print("\n========== Attendance Records ==========\n")

if not records:
    print("No attendance records found.")

for record in records:
    print(f"""
Attendance ID : {record.id}
Student ID    : {record.student_id}
Session ID    : {record.session_id}
Status        : {record.status}
Time          : {record.attendance_time}
Confidence    : {record.confidence}
-----------------------------------------
""")

db.close()