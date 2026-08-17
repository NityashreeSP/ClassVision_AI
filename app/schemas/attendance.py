from pydantic import BaseModel
from datetime import time

class AttendanceResponse(BaseModel):
    student: str
    usn: str
    session_id: int
    status: str
    attendance_time: time | None
    confidence: float

    class Config:
        from_attributes = True