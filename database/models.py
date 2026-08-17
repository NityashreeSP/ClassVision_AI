from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Time,
    Boolean,
    Float,
    ForeignKey,
    UniqueConstraint
)

from database.db import Base

# ---------------------------------------
# Class Group
# ---------------------------------------

class ClassGroup(Base):
    __tablename__ = "class_groups"

    id = Column(Integer, primary_key=True, index=True)

    branch = Column(String, nullable=False)

    year_of_study = Column(Integer, nullable=False)

    semester = Column(Integer, nullable=False)

    section = Column(String, nullable=False)


# ---------------------------------------
# Student
# ---------------------------------------

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)

    usn = Column(String, unique=True, nullable=False)

    name = Column(String, nullable=False)

    branch = Column(String)

    section = Column(String)

    image_path = Column(String, nullable=False)

    embedding_path = Column(String)

    # Will connect student to ClassGroup
    class_group_id = Column(
        Integer,
        ForeignKey("class_groups.id"),
        nullable=True
    )


# ---------------------------------------
# Subject
# ---------------------------------------

class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)

    subject_code = Column(
        String,
        unique=True,
        nullable=False
    )

    subject_name = Column(
        String,
        nullable=False
    )

    faculty_name = Column(
        String,
        nullable=False
    )


# ---------------------------------------
# Class Subject
# ---------------------------------------

class ClassSubject(Base):
    __tablename__ = "class_subjects"

    id = Column(Integer, primary_key=True, index=True)

    class_group_id = Column(
        Integer,
        ForeignKey("class_groups.id"),
        nullable=False
    )

    subject_id = Column(
        Integer,
        ForeignKey("subjects.id"),
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "class_group_id",
            "subject_id",
            name="unique_class_subject"
        ),
    )

# ---------------------------------------
# Teacher
# ---------------------------------------

class Teacher(Base):

    __tablename__ = "teachers"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String,
        unique=True,
        nullable=False
    )

    password_hash = Column(
        String,
        nullable=False
    )

    name = Column(
        String,
        nullable=False
    )

# ---------------------------------------
# Session
# ---------------------------------------

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)

    subject_id = Column(Integer, nullable=False)

    # Will eventually point to ClassSubject
    class_subject_id = Column(
        Integer,
        ForeignKey("class_subjects.id"),
        nullable=True
    )

    session_date = Column(Date, nullable=False)

    start_time = Column(Time, nullable=False)

    end_time = Column(Time, nullable=False)

    grace_minutes = Column(Integer, default=10)

    is_active = Column(Boolean, default=False)


# ---------------------------------------
# Attendance
# ---------------------------------------

class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(
        Integer,
        ForeignKey("students.id")
    )

    session_id = Column(
        Integer,
        ForeignKey("sessions.id")
    )

    status = Column(String)

    attendance_time = Column(Time)

    confidence = Column(Float)