# Background Task Runner

A local web dashboard to create, cancel, and monitor simulated long-running jobs.
A FastAPI backend runs each job in the background. A React board shows each job in a column for its state.

## Features

- You can create a job with a name, a duration in seconds, and an option to simulate a failure.
- The backend runs a maximum of 2 jobs at the same time. Other jobs wait in the `QUEUED` state.
- You can cancel a job while it is queued or running.
- The board has one column for each job state, with a count of the jobs in that column.
- Each job card shows the duration and the time since creation. A card can also show a "Will fail" flag and the error text.
- While a job is queued or running, the board gets new data from the API every 1.5 seconds.
- FastAPI gives interactive API docs at `http://127.0.0.1:8000/docs`.

A job does no real work. It waits for its duration, then it completes or fails.

## Tech stack

| Part | Tools |
| --- | --- |
| Backend | Python 3.13, FastAPI, Pydantic, Uvicorn, uv |
| Frontend | JavaScript, React 19, Vite 8, Axios, oxlint |

## Getting started

### Prerequisites

- [uv](https://docs.astral.sh/uv/) and Python 3.13 or later
- Node.js `^20.19.0` or `>=22.12.0` (the range that Vite 8 needs), with npm

### Start the backend

Open a terminal at the root of the repository. Then run these commands:

```sh
cd backend
uv sync
uv run python main.py
```

The API starts at `http://127.0.0.1:8000`. When a Python file in `backend/` changes, Uvicorn reloads the server.

### Start the frontend

Open a second terminal at the root of the repository. Then run these commands:

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

Use `localhost`, not `127.0.0.1`. The backend accepts browser requests only from `http://localhost:5173`.

### Other frontend scripts

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the frontend into `frontend/dist/` |
| `npm run lint` | Runs oxlint on the frontend code |
| `npm run preview` | Serves the build at `http://localhost:4173` |

The backend does not accept requests from the preview origin. Thus, the preview page cannot get data from the API.

## Job lifecycle

The states come from `JobStatus` in `backend/schemas/job.py`.

```text
QUEUED ──> RUNNING ──> COMPLETED
  │           │
  │           ├──────> FAILED      (when will_fail is true)
  │           │
  └───────────┴──────> CANCELLED   (POST /jobs/{job_id}/cancel)
```

| State | Meaning |
| --- | --- |
| `QUEUED` | The backend created the job. The job waits for a free slot. |
| `RUNNING` | The job has a slot. It waits for `duration_sec` seconds. |
| `COMPLETED` | The job finished, and `will_fail` was false. |
| `FAILED` | The job finished, and `will_fail` was true. The `error` field is `"Job failed as requested"`. |
| `CANCELLED` | A cancel request arrived while the job was queued or running. |

`COMPLETED`, `FAILED`, and `CANCELLED` are final states. You cannot cancel a job in a final state.

## API endpoints

The base URL is `http://127.0.0.1:8000`.

| Method | Path | Request body | Responses |
| --- | --- | --- | --- |
| `POST` | `/jobs` | `name`, `duration_sec`, optional `will_fail` | `202` with the new job, `422` for a body that is not valid |
| `GET` | `/jobs` | None | `200` with a list of all jobs |
| `POST` | `/jobs/{job_id}/cancel` | None | `200` with the cancelled job, `404` for an unknown job, `409` for a job in a final state |

Rules for the request body of `POST /jobs`:

- `name` is a string of 1 or more characters.
- `duration_sec` is an integer that is more than 0.
- `will_fail` is a boolean. The default is `false`.

Each job has these fields:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | A UUID that the backend creates |
| `name` | string | The name from the request |
| `duration_sec` | integer | The run time in seconds |
| `status` | string | One of the five job states |
| `will_fail` | boolean | If true, the job ends in `FAILED` |
| `created_at` | number | The creation time, in Unix seconds |
| `error` | string or null | The error text for a failed job |

Example:

```sh
curl -X POST http://127.0.0.1:8000/jobs \
  -H 'Content-Type: application/json' \
  -d '{"name": "Process report", "duration_sec": 5}'
```

## Project structure

This tree shows the main files. It does not show the `.gitignore` files and the empty `__init__.py` files.

```text
background-task-runner/
├── README.md
├── pyrightconfig.json          # Pyright type-checker settings
├── backend/
│   ├── README.md               # Points to this README
│   ├── main.py                 # FastAPI app, CORS settings, Uvicorn entry point
│   ├── core/
│   │   ├── runner.py           # Creates, runs, and cancels jobs
│   │   └── store.py            # In-memory job store and the limit of 2 jobs at a time
│   ├── routers/
│   │   └── jobs.py             # The /jobs endpoints
│   ├── schemas/
│   │   └── job.py              # JobStatus, JobCreate, and Job models
│   ├── pyproject.toml
│   ├── uv.lock
│   └── .python-version
└── frontend/
    ├── README.md               # Points to this README
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── package-lock.json
    ├── .oxlintrc.json
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.jsx            # React entry point
        ├── App.jsx             # Page layout, polling, create and cancel actions
        ├── App.css
        ├── index.css
        ├── api/
        │   └── jobs.js         # Axios client for the backend API
        ├── components/
        │   ├── CreateJobForm.jsx
        │   ├── JobBoard.jsx
        │   ├── JobColumn.jsx
        │   └── JobCard.jsx
        └── types/
            └── job.js          # The list of job states for the board columns
```

## Known limits

- The backend keeps jobs in memory only. When the backend restarts, all jobs are gone.
- The limit of 2 jobs at a time is the constant `MAX_CONCURRENT_JOBS` in `backend/core/store.py`. It is not a setting.
- The API address `http://127.0.0.1:8000` is fixed in `backend/main.py` and `frontend/src/api/jobs.js`.
- The allowed browser origin `http://localhost:5173` is fixed in `backend/main.py`.
- The repository has no automated tests.
