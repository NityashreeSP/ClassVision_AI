from database.db import Base, engine

from database.models import (
    ClassGroup,
    Student,
    Subject,
    ClassSubject,
    Teacher,
    Session,
    Attendance
)


# Create all database tables
Base.metadata.create_all(bind=engine)


print("Database created successfully!")