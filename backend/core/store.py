import asyncio

from schemas.job import Job

MAX_CONCURRENT_JOBS = 2

jobs: dict[str, Job] = {}
tasks: dict[str, asyncio.Task] = {}
semaphore = asyncio.Semaphore(MAX_CONCURRENT_JOBS)
