from datetime import datetime

from database.db import SessionLocal
from database.models import Session

db = SessionLocal()

print("===== Create New Session =====")

# Check if there is already an active session
active_session = (
    db.query(Session)
    .filter(Session.is_active == True)
    .first()
)

if active_session:
    print(f"\nAn active session already exists! (Session ID: {active_session.id})")
    print("Please end the current session before creating a new one.")
    db.close()
    exit()

# Input details
subject_id = int(input("Subject ID: ").strip())

session_date = datetime.strptime(
    input("Date (YYYY-MM-DD): ").strip(),
    "%Y-%m-%d"
).date()

start_time = datetime.strptime(
    input("Start Time (HH:MM): ").strip(),
    "%H:%M"
).time()

end_time = datetime.strptime(
    input("End Time (HH:MM): ").strip(),
    "%H:%M"
).time()

grace = int(input("Grace Minutes: ").strip())

# Create session
session = Session(
    subject_id=subject_id,
    session_date=session_date,
    start_time=start_time,
    end_time=end_time,
    grace_minutes=grace,
    is_active=True
)

db.add(session)
db.commit()
db.refresh(session)

print("\n✅ Session Created Successfully!")
print(f"Session ID: {session.id}")

db.close()