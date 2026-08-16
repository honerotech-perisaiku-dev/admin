/**
 * API client — Perisaiku Talenta (beta).
 * Sumber: data/perisaiku-talenta.postman_collection.json
 * - Envelope respons: { data, meta, timestamp }
 * - Auth: Bearer accessToken; refresh otomatis saat 401 (token pair dirotasi).
 */
// Kosong = same-origin → dilewatkan proxy Vite ke beta API (lihat vite.config.js).
// Di produksi: set VITE_API_BASE bila FE & API beda origin (dan origin FE sudah di-whitelist CORS backend).
const BASE = import.meta.env.VITE_API_BASE || ''

/* ── Token storage ────────────────────────────────────────────── */
const KEY = 'pt_tokens'
let tokens = null
try { tokens = JSON.parse(localStorage.getItem(KEY) || 'null') } catch { /* abaikan */ }

export function setTokens(t) { tokens = t; localStorage.setItem(KEY, JSON.stringify(t)) }
export function clearTokens() { tokens = null; localStorage.removeItem(KEY) }
export function isLoggedIn() { return !!tokens?.accessToken }

/* ── Error ────────────────────────────────────────────────────── */
export class ApiError extends Error {
  constructor(message, status, body) {
    super(message); this.status = status; this.body = body
    this.details = body?.details || []           // VALIDATION_FAILED → [{field, message}]
  }
}
/** Peta details BE → { namaFieldForm: pesan } via mapping {fieldBE: fieldForm} */
export function fieldErrors(e, mapping = {}) {
  const out = {}
  for (const d of e?.details || []) {
    const key = mapping[d.field] || d.field
    if (!out[key]) out[key] = d.message
  }
  return out
}

/* ── Core request (unwrap envelope + auto-refresh 401) ────────── */
const qs = p => Object.entries(p || {})
  .filter(([, v]) => v !== undefined && v !== null && v !== '')
  .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')

let refreshing = null
async function doRefresh() {
  if (!tokens?.refreshToken) throw new ApiError('Sesi berakhir, silakan masuk kembali', 401)
  refreshing = refreshing || fetch(`${BASE}/api/v1/employer/auth/refresh`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  }).then(async r => {
    refreshing = null
    if (!r.ok) { clearTokens(); throw new ApiError('Sesi berakhir, silakan masuk kembali', 401) }
    const j = await r.json(); setTokens(j.data); return j.data
  })
  return refreshing
}

async function request(path, { method = 'GET', body, form, auth = true, retry = true } = {}) {
  const headers = {}
  if (auth && tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`
  let payload
  if (form) payload = form
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }

  let res
  try { res = await fetch(BASE + path, { method, headers, body: payload }) }
  catch { throw new ApiError('Tidak dapat terhubung ke server', 0) }

  if (res.status === 401 && auth && retry && tokens?.refreshToken) {
    await doRefresh()
    return request(path, { method, body, form, auth, retry: false })
  }
  if (res.status === 204) return null
  let json = null
  try { json = await res.json() } catch { /* non-JSON */ }
  if (!res.ok) {
    const msg = json?.errors?.[0]?.message || json?.message || json?.error || `Terjadi kesalahan (${res.status})`
    throw new ApiError(msg, res.status, json)
  }
  return json // { data, meta }
}

/* ── Label maps (API enum ↔ label desain) ─────────────────────── */
export const STATUS_LABEL = { DRAFT: 'Draf', PUBLISHED: 'Diterbitkan', CLOSED: 'Tutup' }
export const STATUS_VALUE = { Draf: 'DRAFT', Diterbitkan: 'PUBLISHED', Tutup: 'CLOSED' }
export const WORK_TYPE_LABEL = { WFO: 'On-site', WFH: 'Remote', HYBRID: 'Hybrid' }
export const WORK_TYPE_VALUE = { 'On-site': 'WFO', Remote: 'WFH', Hybrid: 'HYBRID' }
export const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: 'Full-time' }, { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' }, { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' }, { value: 'DAILY', label: 'Daily' },
]
export const COMPANY_SIZES = [
  { value: 'SIZE_1_10', label: '1–10 karyawan' }, { value: 'SIZE_11_50', label: '11–50 karyawan' },
  { value: 'SIZE_51_200', label: '51–200 karyawan' }, { value: 'SIZE_201_500', label: '201–500 karyawan' },
  { value: 'SIZE_500_PLUS', label: '> 500 karyawan' },
]
export const STAGE_LABEL = {  // sesuai /meta/enums: applicationStatuses
  APPLIED: 'Melamar', SCREENING: 'Penyaringan', INTERVIEW: 'Wawancara',
  OFFERED: 'Ditawarkan', HIRED: 'Diterima', REJECTED: 'Ditolak',
}
export const APPLY_METHOD_VALUE = { 'In App': 'PLATFORM', 'External Link (Redirect)': 'REDIRECT' }
export const APPLY_METHOD_LABEL = { PLATFORM: 'In App', REDIRECT: 'External Link (Redirect)' }

/* ── Endpoints ────────────────────────────────────────────────── */
export const api = {
  /* Auth (Employer B2B) */
  login: (email, password) => request('/api/v1/employer/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  register: p => request('/api/v1/employer/auth/register', { method: 'POST', body: p, auth: false }),
  checkEmail: email => request(`/api/v1/employer/auth/check-email?email=${encodeURIComponent(email)}`, { auth: false }),
  checkPhone: phone => request(`/api/v1/employer/auth/check-phone?phone=${encodeURIComponent(phone)}`, { auth: false }),
  logout: () => request('/api/v1/employer/auth/logout', { method: 'POST', body: { refreshToken: tokens?.refreshToken } }).finally(clearTokens),
  me: () => request('/api/v1/users/me'),

  /* Company (EMP-01) */
  getCompany: () => request('/api/v1/employer/company'),
  registerCompany: p => request('/api/v1/employer/company', { method: 'POST', body: p }),
  uploadDocument: (file, docType) => {
    const fd = new FormData(); fd.append('file', file)
    return request(`/api/v1/employer/company/documents?docType=${docType}`, { method: 'POST', form: fd })
  },
  listDocuments: () => request('/api/v1/employer/company/documents'),

  /* Profil perusahaan (EMP-05) */
  updateCompanyProfile: p => request('/api/v1/employer/company/profile', { method: 'PUT', body: p }), // hanya description/website/industryId/cityId/companySize
  uploadLogo: file => { const fd = new FormData(); fd.append('file', file); return request('/api/v1/employer/company/logo', { method: 'POST', form: fd }) },
  listPhotos: () => request('/api/v1/employer/company/photos'),
  addPhoto: file => { const fd = new FormData(); fd.append('file', file); return request('/api/v1/employer/company/photos', { method: 'POST', form: fd }) },
  deletePhoto: id => request(`/api/v1/employer/company/photos/${id}`, { method: 'DELETE' }),
  orderPhotos: photoIds => request('/api/v1/employer/company/photos/order', { method: 'PUT', body: { photoIds } }),

  /* Dashboard (EMP-02) */
  dashboard: () => request('/api/v1/employer/dashboard'),
  applications: p => request(`/api/v1/employer/applications?${qs(p)}`),
  interviews: p => request(`/api/v1/employer/interviews?${qs(p)}`),

  /* Jobs (EMP-03) */
  jobs: p => request(`/api/v1/employer/jobs?${qs(p)}`),
  job: id => request(`/api/v1/employer/jobs/${id}`),
  createJob: p => request('/api/v1/employer/jobs', { method: 'POST', body: p }),
  updateJob: (id, p) => request(`/api/v1/employer/jobs/${id}`, { method: 'PUT', body: p }),
  publishJob: id => request(`/api/v1/employer/jobs/${id}/publish`, { method: 'POST' }),
  pauseJob: id => request(`/api/v1/employer/jobs/${id}/pause`, { method: 'POST' }),
  duplicateJob: id => request(`/api/v1/employer/jobs/${id}/duplicate`, { method: 'POST' }),
  closeJob: id => request(`/api/v1/employer/jobs/${id}/close`, { method: 'POST' }), // desain "Hapus" → close (API tak punya DELETE)
  jobApplications: (jobId, p) => request(`/api/v1/employer/jobs/${jobId}/applications?${qs(p)}`),

  /* ATS / Pipeline (EMP-04) */
  jobApplicationStats: jobId => request(`/api/v1/employer/jobs/${jobId}/applications/stats`), // count per tahap (header kolom kanban)
  application: id => request(`/api/v1/employer/applications/${id}`),
  moveApplication: (id, status) => request(`/api/v1/employer/applications/${id}/status`, { method: 'PATCH', body: { status } }),
  bulkMoveApplications: (ids, status) => request('/api/v1/employer/applications/status', { method: 'PATCH', body: { applicationIds: ids, status } }),
  scoreApplication: (id, score) => request(`/api/v1/employer/applications/${id}/score`, { method: 'PATCH', body: { score } }),
  applicationHistory: id => request(`/api/v1/employer/applications/${id}/history`),
  applicationNotes: id => request(`/api/v1/employer/applications/${id}/notes`),
  addApplicationNote: (id, content) => request(`/api/v1/employer/applications/${id}/notes`, { method: 'POST', body: { content } }),
  downloadCv: async id => { // respons file, bukan envelope JSON
    const res = await fetch(`${BASE}/api/v1/employer/applications/${id}/cv`, { headers: tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : {} })
    if (!res.ok) throw new ApiError(`CV tidak tersedia (${res.status})`, res.status)
    return res.blob()
  },

  /* Interview (EMP-07) */
  scheduleInterview: p => request('/api/v1/employer/interviews', { method: 'POST', body: p }), // kandidat harus di tahap INTERVIEW
  rescheduleInterview: (id, p) => request(`/api/v1/employer/interviews/${id}`, { method: 'PATCH', body: p }),
  cancelInterview: id => request(`/api/v1/employer/interviews/${id}/cancel`, { method: 'POST' }),
  completeInterview: id => request(`/api/v1/employer/interviews/${id}/complete`, { method: 'POST' }),
  joinInterview: id => request(`/api/v1/employer/interviews/${id}/join`, { method: 'POST' }),

  /* Referensi (public) */
  jobCategories: () => request('/api/v1/job-categories', { auth: false }),
  industries: () => request('/api/v1/industries', { auth: false }),
  provinces: () => request('/api/v1/provinces', { auth: false }),
  cities: provinceId => request(`/api/v1/cities?${qs({ provinceId })}`, { auth: false }),
  skills: q => request(`/api/v1/skills?${qs({ q })}`, { auth: false }),
  enums: () => request('/api/v1/meta/enums', { auth: false }),
}

/* ── Cache referensi sederhana (dipakai lintas halaman) ───────── */
const refCache = {}
export async function ref(name, ...args) {
  const key = name + JSON.stringify(args)
  if (!refCache[key]) refCache[key] = api[name](...args).then(r => r?.data ?? [])
  return refCache[key]
}
