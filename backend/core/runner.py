import asyncio
import time
import uuid

from core.store import jobs, semaphore, tasks
from schemas.job import Job, JobCreate, JobStatus


async def _run_job(job_id: str) -> None:
    job = jobs[job_id]
    try:
        async with semaphore:
            job.status = JobStatus.RUNNING
            await asyncio.sleep(job.duration_sec)
            if job.will_fail:
                job.status = JobStatus.FAILED
                job.error = "Job failed as requested"
            else:
                job.status = JobStatus.COMPLETED
    except asyncio.CancelledError:
        job.status = JobStatus.CANCELLED
        raise
    finally:
        tasks.pop(job_id, None)


def create_job(payload: JobCreate) -> Job:
    job = Job(
        id=str(uuid.uuid4()),
        name=payload.name,
        duration_sec=payload.duration_sec,
        status=JobStatus.QUEUED,
        will_fail=payload.will_fail,
        created_at=time.time(),
        error=None,
    )
    jobs[job.id] = job
    tasks[job.id] = asyncio.create_task(_run_job(job.id))
    return job


def cancel_job(job_id: str) -> Job | None:
    job = jobs.get(job_id)
    if job is None:
        return None

    if job.status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED):
        return job

    task = tasks.get(job_id)
    if task is not None and not task.done():
        task.cancel()

    job.status = JobStatus.CANCELLED
    return job
