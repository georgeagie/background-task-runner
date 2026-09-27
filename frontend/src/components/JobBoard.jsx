import { JOB_STATUSES } from '../types/job'
import { JobColumn } from './JobColumn'

export function JobBoard({ jobs, cancellingIds, onCancel }) {
  return (
    <div className="job-board">
      {JOB_STATUSES.map((status) => (
        <JobColumn
          key={status}
          status={status}
          jobs={jobs.filter((job) => job.status === status)}
          cancellingIds={cancellingIds}
          onCancel={onCancel}
        />
      ))}
    </div>
  )
}
