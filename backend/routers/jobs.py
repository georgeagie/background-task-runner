from fastapi import APIRouter, HTTPException, status

from core.runner import cancel_job, create_job
from core.store import jobs
from schemas.job import Job, JobCreate, JobStatus

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("", response_model=Job, status_code=status.HTTP_202_ACCEPTED)
async def post_job(payload: JobCreate) -> Job:
    return create_job(payload)


@router.get("", response_model=list[Job])
async def list_jobs() -> list[Job]:
    return list(jobs.values())


@router.post("/{job_id}/cancel", response_model=Job)
async def post_cancel_job(job_id: str) -> Job:
    job = jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    if job.status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Job already {job.status.value}",
        )

    cancelled = cancel_job(job_id)
    assert cancelled is not None
    return cancelled
