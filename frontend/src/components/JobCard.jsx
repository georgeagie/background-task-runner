function formatAge(createdAt) {
  const seconds = Math.max(0, Math.floor(Date.now() / 1000 - createdAt))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

export function JobCard({ job, onCancel, cancelling }) {
  const canCancel = job.status === 'QUEUED' || job.status === 'RUNNING'

  return (
    <article className="job-card">
      <h3 className="job-card__name">{job.name}</h3>
      <dl className="job-card__meta">
        <div>
          <dt>Duration</dt>
          <dd>{job.duration_sec}s</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd>{formatAge(job.created_at)}</dd>
        </div>
      </dl>
      {job.will_fail && <p className="job-card__flag">Will fail</p>}
      {job.error && <p className="job-card__error">{job.error}</p>}
      {canCancel && (
        <button
          type="button"
          className="job-card__cancel"
          disabled={cancelling}
          onClick={() => onCancel(job.id)}
        >
          {cancelling ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </article>
  )
}
