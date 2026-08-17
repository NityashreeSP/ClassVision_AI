from pydantic import BaseModel
from datetime import date, time


class SessionCreate(BaseModel):

    class_subject_id: int

    session_date: date

    start_time: time

    end_time: time

    grace_minutes: int = 10


class SessionResponse(BaseModel):

    id: int

    class_subject_id: int

    subject_id: int

    session_date: date

    start_time: time

    end_time: time

    grace_minutes: int

    is_active: bool

    class Config:
        from_attributes = True