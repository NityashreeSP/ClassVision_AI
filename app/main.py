from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.subjects import router as subject_router
from database.db import migrate_database, create_tables
from app.api.class_groups import router as class_group_router
from app.api.students import router as student_router
from app.api.sessions import router as session_router
from app.api.attendance import router as attendance_router
from app.api.class_subjects import router as class_subject_router
from app.api.auth import router as auth_router
from app.api import reports

# ---------------------------------------
# Database Setup
# ---------------------------------------

migrate_database()
create_tables()


# ---------------------------------------
# FastAPI
# ---------------------------------------

app = FastAPI(
    title="ClassVision AI",
    description="AI Powered Attendance Management System",
    version="1.0.0"
)


app.include_router(student_router)
app.include_router(session_router)
app.include_router(attendance_router)
app.include_router(class_group_router)
app.include_router(subject_router)
app.include_router(class_subject_router)
app.include_router(auth_router)
app.include_router(
    reports.router
)

@app.get("/")
def home():
    return {
        "message": "Welcome to ClassVision AI 🚀"
    }


# ---------------------------------------
# CORS
# ---------------------------------------

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"]
)