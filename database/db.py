from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, declarative_base


# ---------------------------------------
# SQLite Database
# ---------------------------------------

DATABASE_URL = "sqlite:///database/classvision.db"


# ---------------------------------------
# Create Engine
# ---------------------------------------

engine = create_engine(
    DATABASE_URL,
    echo=False
)


# ---------------------------------------
# Create Session
# ---------------------------------------

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# ---------------------------------------
# Base Class
# ---------------------------------------

Base = declarative_base()


# ---------------------------------------
# Database Migration
# ---------------------------------------

def migrate_database():

    inspector = inspect(engine)

    existing_tables = inspector.get_table_names()

    with engine.begin() as connection:

        # ---------------------------------------
        # Add class_group_id to students
        # ---------------------------------------

        if "students" in existing_tables:

            student_columns = [
                column["name"]
                for column in inspector.get_columns("students")
            ]

            if "class_group_id" not in student_columns:

                connection.execute(
                    text(
                        """
                        ALTER TABLE students
                        ADD COLUMN class_group_id INTEGER
                        """
                    )
                )

                print(
                    "Added class_group_id to students table"
                )

        # ---------------------------------------
        # Add class_subject_id to sessions
        # ---------------------------------------

        if "sessions" in existing_tables:

            session_columns = [
                column["name"]
                for column in inspector.get_columns("sessions")
            ]

            if "class_subject_id" not in session_columns:

                connection.execute(
                    text(
                        """
                        ALTER TABLE sessions
                        ADD COLUMN class_subject_id INTEGER
                        """
                    )
                )

                print(
                    "Added class_subject_id to sessions table"
                )


# ---------------------------------------
# Create Tables
# ---------------------------------------

def create_tables():

    # Import models so SQLAlchemy knows about them
    from database import models

    Base.metadata.create_all(bind=engine)