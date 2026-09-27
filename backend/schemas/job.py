from enum import Enum

from pydantic import BaseModel, Field


class JobStatus(str, Enum):
    QUEUED = "QUEUED"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class JobCreate(BaseModel):
    name: str = Field(min_length=1)
    duration_sec: int = Field(gt=0)
    will_fail: bool = False


class Job(BaseModel):
    id: str
    name: str
    duration_sec: int
    status: JobStatus
    will_fail: bool
    created_at: float
    error: str | None = None
