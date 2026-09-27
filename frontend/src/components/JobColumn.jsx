import { JobCard } from './JobCard'

const STATUS_LABELS = {
  QUEUED: 'Queued',
  RUNNING: 'Running',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
}

export function JobColumn({ status, jobs, cancellingIds, onCancel }) {
  return (
    <section className={`job-column job-column--${status.toLowerCase()}`}>
      <header className="job-column__header">
        <h2>{STATUS_LABELS[status]}</h2>
        <span className="job-column__count">{jobs.length}</span>
      </header>
      <div className="job-column__list">
        {jobs.length === 0 ? (
          <p className="job-column__empty">No jobs</p>
        ) : (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              cancelling={cancellingIds.has(job.id)}
              onCancel={onCancel}
            />
          ))
        )}
      </div>
    </section>
  )
}
