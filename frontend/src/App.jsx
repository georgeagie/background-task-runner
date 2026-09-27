import { useCallback, useEffect, useState } from 'react'
import { cancelJob, createJob, listJobs } from './api/jobs'
import { CreateJobForm } from './components/CreateJobForm'
import { JobBoard } from './components/JobBoard'
import './App.css'

const POLL_MS = 1500

function App() {
  const [jobs, setJobs] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [cancellingIds, setCancellingIds] = useState(new Set())
  const [loadError, setLoadError] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const data = await listJobs()
      setJobs(data)
      setLoadError(null)
    } catch {
      setLoadError('Could not reach the API. Is the backend running?')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const hasActive = jobs.some(
      (job) => job.status === 'QUEUED' || job.status === 'RUNNING',
    )
    if (!hasActive) return

    const id = window.setInterval(() => {
      void refresh()
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [jobs, refresh])

  async function handleCreate(payload) {
    await createJob(payload)
    setShowForm(false)
    await refresh()
  }

  async function handleCancel(id) {
    setCancellingIds((prev) => new Set(prev).add(id))
    try {
      await cancelJob(id)
      await refresh()
    } catch {
      // leave card as-is; next poll will reconcile
    } finally {
      setCancellingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Background Task Runner</h1>
        {!showForm && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setShowForm(true)}
          >
            + New Job
          </button>
        )}
      </header>

      {showForm && (
        <CreateJobForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loadError && <p className="app__error">{loadError}</p>}

      <JobBoard
        jobs={jobs}
        cancellingIds={cancellingIds}
        onCancel={handleCancel}
      />
    </div>
  )
}

export default App
