from datetime import datetime

from database.db import SessionLocal
from database.models import Session, Student, Attendance

db = SessionLocal()

# ----------------------------------------
# Find Active Session
# ----------------------------------------

active_session = (
    db.query(Session)
    .filter(Session.is_active == True)
    .first()
)

if not active_session:
    print("No Active Session Found!")
    db.close()
    exit()

print(f"Ending Session : {active_session.id}")

# ----------------------------------------
# Get All Students
# ----------------------------------------

students = db.query(Student).all()

# ----------------------------------------
# Get Students Already Marked
# ----------------------------------------

attendance_records = (
    db.query(Attendance)
    .filter(Attendance.session_id == active_session.id)
    .all()
)

present_student_ids = {
    record.student_id
    for record in attendance_records
}

# ----------------------------------------
# Mark Remaining Students Absent
# ----------------------------------------

absent_count = 0

for student in students:

    if student.id not in present_student_ids:

        attendance = Attendance(
            student_id=student.id,
            session_id=active_session.id,
            status="Absent",
            attendance_time=datetime.now().time(),
            confidence=0.0
        )

        db.add(attendance)
        absent_count += 1

# ----------------------------------------
# Close Session
# ----------------------------------------

active_session.is_active = False

db.commit()

print("\nSession Closed Successfully!")
print(f"Absent Students Marked : {absent_count}")

db.close()