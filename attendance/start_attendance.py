from datetime import datetime

from database.db import SessionLocal
from database.models import Session, Student, Attendance

db = SessionLocal()

# Check active session
active_session = (
    db.query(Session)
    .filter(Session.is_active == True)
    .first()
)

if not active_session:
    print("No Active Session Found!")
    db.close()
    exit()

print("Active Session Found")
print(f"Session ID : {active_session.id}")
print(f"Subject ID : {active_session.subject_id}")
print(f"Start Time : {active_session.start_time}")
print(f"End Time   : {active_session.end_time}")

# Temporary testing
recognized_usn = "ABC"

student = (
    db.query(Student)
    .filter(Student.usn == recognized_usn)
    .first()
)

if not student:
    print("Student not found!")
    db.close()
    exit()

print("\nStudent Found")
print("ID      :", student.id)
print("USN     :", student.usn)
print("Name    :", student.name)

# Check duplicate attendance
existing = (
    db.query(Attendance)
    .filter(
        Attendance.student_id == student.id,
        Attendance.session_id == active_session.id
    )
    .first()
)

if existing:
    print("\nAttendance already marked!")
    db.close()
    exit()

# Save attendance
attendance = Attendance(
    student_id=student.id,
    session_id=active_session.id,
    status="Present",
    attendance_time=datetime.now().time(),
    confidence=0.98
)

db.add(attendance)
db.commit()

print("\nAttendance Marked Successfully!")

db.close()