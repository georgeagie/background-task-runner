import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
})

export async function listJobs() {
  const { data } = await api.get('/jobs')
  return data
}

export async function createJob(payload) {
  const { data } = await api.post('/jobs', payload)
  return data
}

export async function cancelJob(id) {
  const { data } = await api.post(`/jobs/${id}/cancel`)
  return data
}
