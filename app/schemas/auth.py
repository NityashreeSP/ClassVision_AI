from pydantic import BaseModel


class TeacherRegister(BaseModel):

    username: str

    name: str

    password: str


class TeacherLogin(BaseModel):

    username: str

    password: str


class TokenResponse(BaseModel):

    access_token: str

    token_type: str