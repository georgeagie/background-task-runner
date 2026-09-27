import { useState } from 'react'

export function CreateJobForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [durationSec, setDurationSec] = useState(5)
  const [willFail, setWillFail] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        duration_sec: durationSec,
        will_fail: willFail,
      })
      setName('')
      setDurationSec(5)
      setWillFail(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="create-job-form" onSubmit={handleSubmit}>
      <div className="create-job-form__fields">
        <label>
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={1}
            placeholder="e.g. Process report"
            autoFocus
          />
        </label>
        <label>
          Duration (seconds)
          <input
            type="number"
            value={durationSec}
            onChange={(e) => setDurationSec(Number(e.target.value))}
            required
            min={1}
          />
        </label>
        <label className="create-job-form__checkbox">
          <input
            type="checkbox"
            checked={willFail}
            onChange={(e) => setWillFail(e.target.checked)}
          />
          Simulate failure
        </label>
      </div>
      {error && <p className="create-job-form__error">{error}</p>}
      <div className="create-job-form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Creating…' : 'Create job'}
        </button>
      </div>
    </form>
  )
}
