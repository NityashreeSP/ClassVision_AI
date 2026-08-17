from pydantic import BaseModel


class StudentCreate(BaseModel):
    usn: str
    name: str
    branch: str
    section: str


class StudentResponse(BaseModel):
    id: int
    usn: str
    name: str
    branch: str
    section: str

    class Config:
        from_attributes = True