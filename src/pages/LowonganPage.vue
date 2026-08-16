<script setup>
/**
 * LowonganPage — Job Posting Management / Daftar Lowongan (Figma 95:1857; empty 79:327).
 * Spec dari Figma:
 * - Status (note 117:3408): Draf = belum diterbitkan · Diterbitkan = tampil ke pengguna · Tutup = tidak dapat diakses.
 * - Aksi per status (303:3276): Diterbitkan → 👁 Lihat Detail + ⋮(Edit/Duplicate/—/Hapus);
 *   Tutup → 👁 + ⋮(Duplicate/—/Hapus); Draf → ✏ Edit + ⋮(Duplicate/—/Hapus).
 * - Default sort: tanggal dibuat terbaru (note 136:5212). Kolom sortable: Posisi ID, Nama Posisi, Jumlah Pelamar.
 * - Filter (136:2308): Tanggal Dibuat/Tutup (range), Kategori, Lokasi, Mode Kerja, Dibuat Oleh + Kembali/Simpan.
 */
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { api, ref as refdata, STATUS_LABEL, WORK_TYPE_LABEL, WORK_TYPE_VALUE, isLoggedIn } from '../lib/api.js'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import bell from '../assets/icon-bell.svg'
import avatarBudi from '../assets/avatar-budi.png'
import icSearch from '../assets/icon-search.svg'
import icFilter from '../assets/icon-filter.svg'
import icSort from '../assets/icon-sort.svg'
import icEye from '../assets/icon-eye-action.svg'
import icKebab from '../assets/icon-kebab.svg'
import icEdit from '../assets/icon-edit.svg'
import icDuplicate from '../assets/icon-duplicate.svg'
import icTrash from '../assets/icon-trash.svg'
import icActEye from '../assets/icon-act-eye.svg'
import icActKebab from '../assets/icon-act-kebab.svg'
import icActEdit from '../assets/icon-act-edit.svg'
import icPgFirst from '../assets/icon-pg-first.svg'
import icPgPrev from '../assets/icon-pg-prev.svg'
import icPgNext from '../assets/icon-pg-next.svg'
import icPgLast from '../assets/icon-pg-last.svg'
import icCalendar from '../assets/icon-calendar-sm.svg'
import icClose from '../assets/icon-close.svg'
import icInbox from '../assets/icon-inbox.svg'
// icClose sudah diimpor di atas

const props = defineProps({ empty: { type: Boolean, default: false } })

/* ── Integrasi API (fallback ke data demo bila offline/belum login) ── */
const apiRows = ref(null)          // null = belum ada data API → pakai demo
const apiTotal = ref(0)
const apiTotalPages = ref(1)
const catMap = ref({})             // jobCategoryId → nama
const cityMap = ref({})
async function loadJobs() {
  if (!isLoggedIn()) return
  try {
    const [cats, cits] = await Promise.all([refdata('jobCategories'), refdata('cities')])
    catMap.value = Object.fromEntries(cats.map(c => [c.id, c.name]))
    cityMap.value = Object.fromEntries(cits.map(c => [c.id, c.name]))
    const params = {
      q: search.value || undefined,
      jobCategoryId: filters.kategori || undefined,
      cityId: filters.lokasi || undefined,
      workType: filters.modeKerja ? WORK_TYPE_VALUE[filters.modeKerja] : undefined,
      page: page.value - 1, size: 15,
    }
    const r = await api.jobs(params)                 // GET /employer/jobs
    apiTotal.value = r?.meta?.totalElements ?? 0
    apiTotalPages.value = Math.max(r?.meta?.totalPages ?? 1, 1)
    apiRows.value = (r?.data ?? []).map(j => ({
      _id: j.id,
      id: j.code || j.id.slice(0, 8),
      posisi: j.title,
      kategori: catMap.value[j.jobCategoryId] || '-',
      lokasi: cityMap.value[j.cityId] || '-',
      setting: WORK_TYPE_LABEL[j.workType] || j.workType,
      pelamar: j.applicantCount ?? 0,
      kuota: `${j.hiredCount ?? 0}/${j.quota ?? 0}`,
      tglTutup: j.deadline ? new Date(j.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: '2-digit' }) : '-',
      tglDibuat: j.createdAt ? new Date(j.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: '2-digit' }) : '-',
      oleh: 'Anda',
      status: STATUS_LABEL[j.status] || j.status,
    }))
  } catch (e) { console.warn('[api jobs]', e.message) } // fallback demo
}
onMounted(loadJobs)
// watcher didaftarkan setelah deklarasi search/page/filters (lihat bawah) — watch() mengeksekusi
// getter-nya langsung saat setup, jadi mendaftar di sini memicu ReferenceError (TDZ)

/* ── Data demo (dari desain; di project utama: API) ── */
const JOBS = [
  { id: 'JOB-20', posisi: 'Product Designer', kategori: 'Designer', lokasi: 'Jakarta', setting: 'On-site', pelamar: 34, kuota: '3/10', tglTutup: "2 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-19', posisi: 'BE Engineer', kategori: 'Software Engineer', lokasi: 'Medan', setting: 'Remote', pelamar: 34, kuota: '0/10', tglTutup: "2 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-18', posisi: 'FE Engineer', kategori: 'Software Engineer', lokasi: 'Jakarta', setting: 'Hybrid', pelamar: 34, kuota: '9/10', tglTutup: "2 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Tutup' },
  { id: 'JOB-17', posisi: 'QA Engineer', kategori: 'Software Engineer', lokasi: 'Jakarta', setting: 'Hybrid', pelamar: 34, kuota: '10/10', tglTutup: "2 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Draf' },
  { id: 'JOB-16', posisi: 'Data Analyst', kategori: 'Analyst', lokasi: 'Bandung', setting: 'On-site', pelamar: 34, kuota: '4/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-15', posisi: 'UI/UX Designer', kategori: 'Designer', lokasi: 'Yogyakarta', setting: 'Remote', pelamar: 34, kuota: '2/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-14', posisi: 'System Administrator', kategori: 'IT Support', lokasi: 'Surabaya', setting: 'Hybrid', pelamar: 34, kuota: '1/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Tutup' },
  { id: 'JOB-13', posisi: 'Marketing Specialist', kategori: 'Marketing', lokasi: 'Bali', setting: 'On-site', pelamar: 34, kuota: '5/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Draf' },
  { id: 'JOB-12', posisi: 'Content Writer', kategori: 'Writer', lokasi: 'Jakarta', setting: 'Remote', pelamar: 34, kuota: '7/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-11', posisi: 'DevOps Engineer', kategori: 'Engineer', lokasi: 'Jakarta', setting: 'Hybrid', pelamar: 34, kuota: '3/10', tglTutup: "3 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Tutup' },
  { id: 'JOB-10', posisi: 'Sales Executive', kategori: 'Sales', lokasi: 'Tangerang', setting: 'On-site', pelamar: 34, kuota: '6/10', tglTutup: "4 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-09', posisi: 'Graphic Designer', kategori: 'Designer', lokasi: 'Semarang', setting: 'Remote', pelamar: 34, kuota: '8/10', tglTutup: "4 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Diterbitkan' },
  { id: 'JOB-08', posisi: 'Network Engineer', kategori: 'IT Support', lokasi: 'Surabaya', setting: 'Hybrid', pelamar: 34, kuota: '3/10', tglTutup: "4 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Tutup' },
  { id: 'JOB-07', posisi: 'HR Manager', kategori: 'HR', lokasi: 'Jakarta', setting: 'Remote', pelamar: 34, kuota: '4/10', tglTutup: "4 Jan '26", tglDibuat: "2 Jan '26", oleh: 'Budi Santoso', status: 'Draf' },
]

const BADGE = {
  Diterbitkan: { bg: '#d1fae5', fg: '#065f46', bd: '#d1fae5' },
  Tutup: { bg: '#fee2e2', fg: '#991b1b', bd: '#fee2e2' },
  Draf: { bg: '#f6f4f4', fg: '#4c4f59', bd: '#e6e6e7' },
}

const search = ref('')
const showFilter = ref(false)
const openMenu = ref('')          // id baris yang kebab-nya terbuka
const page = ref(1)
const sort = reactive({ key: 'tglDibuat', dir: 'desc' }) // default: terbaru (note desainer)

const filters = reactive({ tglDibuat: '', tglTutup: '', kategori: '', lokasi: '', modeKerja: '', oleh: '' })

watch([() => page.value, () => filters.kategori, () => filters.lokasi, () => filters.modeKerja], loadJobs)
let searchTimer
watch(() => search.value, () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadJobs, 400) })
// Filter: saat login → opsi dari API (value = UUID, dikirim ke jobCategoryId/cityId);
// mode demo → daftar statis (dibandingkan by nama)
const KATEGORI = ref(['Designer', 'Software Engineer', 'Analyst', 'IT Support', 'Marketing'])
const LOKASI = ref(['Jakarta', 'Medan', 'Bandung', 'Yogyakarta', 'Surabaya'])
const MODE = ['On-site', 'Remote', 'Hybrid']   // enum workTypes terverifikasi via /meta/enums
onMounted(async () => {
  if (!isLoggedIn()) return
  try {
    const [cats, cits] = await Promise.all([refdata('jobCategories'), refdata('cities')])
    if (cats.length) KATEGORI.value = cats.map(c => ({ value: c.id, label: c.name }))
    if (cits.length) LOKASI.value = cits.map(c => ({ value: c.id, label: c.name }))
  } catch { /* offline */ }
})

const rows = computed(() => {
  if (props.empty) return []
  if (apiRows.value) return apiRows.value            // data server (sudah difilter/sort/paginated)
  let r = JOBS.filter(j =>
    (!search.value || j.posisi.toLowerCase().includes(search.value.toLowerCase()) || j.id.toLowerCase().includes(search.value.toLowerCase())) &&
    (!filters.kategori || j.kategori === filters.kategori) &&
    (!filters.lokasi || j.lokasi === filters.lokasi) &&
    (!filters.modeKerja || j.setting === filters.modeKerja)
  )
  const dir = sort.dir === 'asc' ? 1 : -1
  r.sort((a, b) => (a[sort.key] > b[sort.key] ? dir : a[sort.key] < b[sort.key] ? -dir : 0))
  return r
})

function toggleSort(key) {
  if (sort.key === key) sort.dir = sort.dir === 'asc' ? 'desc' : 'asc'
  else { sort.key = key; sort.dir = 'asc' }
}
const showDelete = ref(false)
const deleteJob = ref(null)
const toastMsg = ref('')
async function action(type, job) {
  openMenu.value = ''
  if (type === 'detail') { sessionStorage.setItem('pt_job', job._id || ''); location.hash = '/lowongan/detail' }
  else if (type === 'edit') { sessionStorage.setItem('pt_job', job._id || ''); location.hash = job.status === 'Draf' ? '/lowongan/edit-draft' : '/lowongan/edit' }
  else if (type === 'duplicate') {
    try { if (job._id) await api.duplicateJob(job._id); toastMsg.value = 'Lowongan berhasil diduplikasi'; loadJobs() }
    catch (e) { toastMsg.value = e.message }
    setTimeout(() => (toastMsg.value = ''), 2500)
  }
  else if (type === 'hapus') { deleteJob.value = job; showDelete.value = true }
}
async function doDelete() {
  showDelete.value = false
  try {
    // API tidak punya DELETE — "Hapus" dipetakan ke close (terminal) sesuai dokumentasi
    if (deleteJob.value?._id) await api.closeJob(deleteJob.value._id)
    toastMsg.value = 'Lowongan berhasil dihapus'
    loadJobs()
  } catch (e) { toastMsg.value = e.message }
  setTimeout(() => (toastMsg.value = ''), 2500)
}
const go = t => { if (t === 'lowongan/tambah') location.hash = '/lowongan/tambah'; else console.log('[nav]', t) }
</script>

<template>
  <div class="lw-page" @click="openMenu = ''">
    <DashSidebar active="lowongan" />
    <main class="lw-main">
      <TopBar />

      <div class="lw-title-row">
        <div class="lw-title-texts">
          <h1 class="lw-title">Lowongan</h1>
          <p class="lw-subtitle">Kelola semua lowongan pekerjaan Anda di sini</p>
        </div>
        <button type="button" class="lw-btn-primary" @click="go('lowongan/tambah')">Post Job</button>
      </div>

      <div class="lw-card">
        <div class="lw-card__toolbar">
          <h2 class="lw-card__title">Daftar Lowongan</h2>
          <div class="lw-card__tools">
            <div class="lw-search">
              <img :src="icSearch" alt="" width="16" height="16" />
              <input v-model="search" type="text" placeholder="Cari Nama Posisi atau Posisi ID" />
            </div>
            <button type="button" class="lw-filter-btn" @click.stop="showFilter = !showFilter">
              Filter <img :src="icFilter" alt="" width="14" height="12" />
            </button>

            <!-- Panel Filter (Figma 136:2308) -->
            <div v-if="showFilter" class="filter-panel" @click.stop>
              <div class="filter-panel__head">
                <h3>Filter</h3>
                <button type="button" class="filter-panel__close" @click="showFilter = false"><img :src="icClose" alt="" width="16" height="16" /></button>
              </div>
              <label class="ff"><span>Tanggal Dibuat</span>
                <span class="ff__input"><input v-model="filters.tglDibuat" placeholder="DD/MM/YYYY - DD/MM/YYYY" /><img :src="icCalendar" alt="" width="13" height="14" /></span>
              </label>
              <label class="ff"><span>Tanggal Tutup</span>
                <span class="ff__input"><input v-model="filters.tglTutup" placeholder="DD/MM/YYYY - DD/MM/YYYY" /><img :src="icCalendar" alt="" width="13" height="14" /></span>
              </label>
              <div class="ff-row">
                <label class="ff"><span>Kategori Pekerjaan</span>
                  <span class="ff__input"><select v-model="filters.kategori"><option value=""></option><option v-for="k in (KATEGORI.value || KATEGORI)" :key="k.value || k" :value="k.value || k">{{ k.label || k }}</option></select></span>
                </label>
                <label class="ff"><span>Lokasi</span>
                  <span class="ff__input"><select v-model="filters.lokasi"><option value=""></option><option v-for="l in (LOKASI.value || LOKASI)" :key="l.value || l" :value="l.value || l">{{ l.label || l }}</option></select></span>
                </label>
              </div>
              <div class="ff-row">
                <label class="ff"><span>Mode Kerja</span>
                  <span class="ff__input"><select v-model="filters.modeKerja"><option value=""></option><option v-for="m in MODE" :key="m">{{ m }}</option></select></span>
                </label>
                <label class="ff"><span>Dibuat Oleh</span>
                  <span class="ff__input"><select v-model="filters.oleh"><option value=""></option><option>Budi Santoso</option></select></span>
                </label>
              </div>
              <div class="filter-panel__actions">
                <button type="button" class="fp-btn fp-btn--ghost" @click="showFilter = false">Kembali</button>
                <button type="button" class="fp-btn fp-btn--primary" @click="showFilter = false">Simpan</button>
              </div>
            </div>
          </div>
        </div>

        <div class="lw-table-wrap">
          <table class="lw-table">
            <thead>
              <tr>
                <th class="sortable" @click="toggleSort('id')">POSISI ID <img :src="icSort" alt="" width="7" height="11" /></th>
                <th class="sortable" @click="toggleSort('posisi')">NAMA POSISI <img :src="icSort" alt="" width="7" height="11" /></th>
                <th>KATEGORI PEKERJAAN</th>
                <th>LOKASI</th>
                <th>WORK SETTING</th>
                <th class="sortable" @click="toggleSort('pelamar')">JUMLAH PELAMAR <img :src="icSort" alt="" width="7" height="11" /></th>
                <th>KUOTA TERISI</th>
                <th>TGL TUTUP</th>
                <th>TGL DIBUAT</th>
                <th>DIBUAT OLEH</th>
                <th class="sticky-status">STATUS</th>
                <th class="sticky-aksi">AKSI</th>
              </tr>
            </thead>
            <tbody v-if="rows.length">
              <tr v-for="j in rows" :key="j.id">
                <td>{{ j.id }}</td>
                <td>{{ j.posisi }}</td>
                <td>{{ j.kategori }}</td>
                <td>{{ j.lokasi }}</td>
                <td>{{ j.setting }}</td>
                <td>{{ j.pelamar }} Pelamar</td>
                <td>{{ j.kuota }}</td>
                <td>{{ j.tglTutup }}</td>
                <td>{{ j.tglDibuat }}</td>
                <td>{{ j.oleh }}</td>
                <td class="sticky-status"><span class="lw-badge" :style="{ background: BADGE[j.status].bg, color: BADGE[j.status].fg }">{{ j.status }}</span></td>
                <td class="sticky-aksi">
                  <div class="lw-actions">
                    <button v-if="j.status !== 'Draf'" type="button" class="lw-icon-btn" title="Lihat Detail" @click="action('detail', j)"><img :src="icActEye" alt="Lihat Detail" width="12" height="9" /></button>
                    <button v-else type="button" class="lw-icon-btn" title="Edit" @click="action('edit', j)"><img :src="icActEdit" alt="Edit" width="12" height="12" /></button>
                    <span class="lw-menu-anchor">
                      <button type="button" class="lw-icon-btn" title="More" @click.stop="openMenu = openMenu === j.id ? '' : j.id"><img :src="icActKebab" alt="More" width="3" height="11" /></button>
                      <!-- Menu kebab (Figma Action Behavior 303:3276) -->
                      <div v-if="openMenu === j.id" class="kebab-menu" @click.stop>
                        <button v-if="j.status === 'Diterbitkan'" type="button" class="kebab-item" @click="action('edit', j)"><img :src="icEdit" alt="" width="14" height="14" /> Edit Lowongan</button>
                        <button type="button" class="kebab-item" @click="action('duplicate', j)"><img :src="icDuplicate" alt="" width="14" height="14" /> Duplicate Lowongan</button>
                        <hr class="kebab-divider" />
                        <button type="button" class="kebab-item kebab-item--danger" @click="action('hapus', j)"><img :src="icTrash" alt="" width="13" height="14" /> Hapus Lowongan</button>
                      </div>
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
            <tbody v-else>
              <tr><td colspan="12">
                <div class="lw-empty"><img :src="icInbox" alt="" width="32" height="32" /><p>Belum ada lowongan</p></div>
              </td></tr>
            </tbody>
          </table>
        </div>

        <div class="lw-footer">
          <span class="lw-footer__info">Menampilkan {{ rows.length }} dari {{ empty ? 0 : (apiRows ? apiTotal : 20) }} lowongan</span>
          <div class="lw-pager">
            <div class="lw-pg-group">
              <button type="button" class="lw-pg-circle" aria-label="Halaman pertama" @click="page = 1"><img :src="icPgFirst" alt="" width="14" height="14" /></button>
              <button type="button" class="lw-pg-circle" aria-label="Sebelumnya" @click="page = Math.max(1, page - 1)"><img :src="icPgPrev" alt="" width="5" height="8" /></button>
            </div>
            <div class="lw-pg-group">
              <button v-for="p in 3" :key="p" type="button" class="lw-pg-num" :class="{ 'lw-pg-num--active': page === p }" @click="page = p">{{ p }}</button>
            </div>
            <div class="lw-pg-group">
              <button type="button" class="lw-pg-circle" aria-label="Berikutnya" @click="page = Math.min(3, page + 1)"><img :src="icPgNext" alt="" width="5" height="8" /></button>
              <button type="button" class="lw-pg-circle" aria-label="Halaman terakhir" @click="page = 3"><img :src="icPgLast" alt="" width="14" height="14" style="transform: rotate(180deg)" /></button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal Hapus (Figma 136:14305) -->
    <div v-if="showDelete" class="lw-overlay" @click.self="showDelete = false">
      <div class="lw-modal">
        <div class="lw-modal__head">
          <h3>Hapus Lowongan</h3>
          <button type="button" class="lw-modal__close" @click="showDelete = false"><img :src="icClose" alt="" width="16" height="16" /></button>
        </div>
        <p class="lw-modal__body">Apakah anda yakin ingin menghapus lowongan ini?</p>
        <div class="lw-modal__actions">
          <button type="button" class="lw-btn-sm lw-btn-sm--ghost" @click="showDelete = false">Batal</button>
          <button type="button" class="lw-btn-sm lw-btn-sm--danger" @click="doDelete">Hapus Lowongan</button>
        </div>
      </div>
    </div>
    <div v-if="toastMsg" class="lw-toast">✓ {{ toastMsg }}</div>
  </div>
</template>

<style scoped>
.lw-page { display: flex; align-items: stretch; min-height: 100vh; background: #f9f9f9; }
.lw-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; padding-bottom: 40px; }
.lw-topbar {
  display: flex; align-items: center; justify-content: flex-end; gap: 16px;
  padding: 20px 40px; background: var(--color-bg-default);
}
.lw-topbar__bell { display: flex; padding: 10px; background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 99px; cursor: pointer; }
.lw-topbar__user { display: flex; align-items: center; gap: 12px; }
.lw-topbar__user-text { display: flex; flex-direction: column; align-items: flex-end; }
.lw-topbar__name { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: #000; }
.lw-topbar__role { font-family: var(--font-ui); font-size: 11px; color: #64748b; }
.lw-topbar__avatar { border-radius: 20px; object-fit: cover; }

.lw-title-row { display: flex; align-items: flex-start; gap: 10px; padding: 0 40px; }
.lw-title-texts { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.lw-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.lw-subtitle { margin: 0; font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: #64748b; }
.lw-btn-primary {
  width: 161px; height: 48px; border: none; border-radius: var(--radius-button); cursor: pointer;
  background: var(--color-brand-primary); color: #fff;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px;
  font-feature-settings: 'lnum' 1, 'tnum' 1;
}
.lw-btn-primary:hover { background: #0041cc; }

.lw-card {
  display: flex; flex-direction: column; margin: 0 40px; padding: 24px;
  background: var(--color-bg-default); border: 1px solid var(--color-stroke-lighter);
  border-radius: 16px; filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.lw-card__toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 8px; }
.lw-card__title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: var(--color-text-darker); }
.lw-card__tools { position: relative; display: flex; align-items: center; gap: 12px; }
.lw-search {
  display: flex; align-items: center; gap: 8px; width: 320px; height: 40px; padding: 0 12px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 99px;
}
.lw-search input {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-heading); font-size: 12px; color: var(--color-text-darker);
}
.lw-search input::placeholder { color: var(--color-text-lightest); }
.lw-filter-btn {
  display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 99px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: var(--color-text-darker);
}
.lw-filter-btn:hover { border-color: var(--color-brand-primary); }

/* Filter panel */
.filter-panel {
  position: absolute; right: 0; top: 48px; z-index: 30;
  display: flex; flex-direction: column; gap: 16px; width: 468px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0px 1px 3px rgba(0,0,0,0.1), 0px 1px 2px rgba(0,0,0,0.06);
}
.filter-panel__head { display: flex; align-items: center; justify-content: space-between; }
.filter-panel__head h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: var(--color-text-darker); }
.filter-panel__close { display: flex; padding: 4px; background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 99px; cursor: pointer; }
.ff { display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0; }
.ff > span:first-child { font-family: 'Open Sans', sans-serif; font-weight: 500; font-size: 12px; line-height: 18px; color: var(--color-text-body); }
.ff__input {
  display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 4px;
}
.ff__input input, .ff__input select {
  flex: 1; min-width: 0; border: none; outline: none; background: none; appearance: none;
  font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px; color: var(--color-text-body);
}
.ff__input input::placeholder { color: var(--color-text-lightest); }
.ff-row { display: flex; gap: 16px; }
.filter-panel__actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.fp-btn { height: 40px; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; }
.fp-btn--ghost { background: none; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.fp-btn--primary { width: 121px; background: var(--color-brand-primary); border: none; color: #fff; }

/* Table */
.lw-table-wrap { overflow-x: auto; }
.lw-table { width: 100%; min-width: 1420px; border-collapse: separate; border-spacing: 0; }
.lw-table th {
  background: #fff; padding: 12px 20px 12px 0; text-align: left; white-space: nowrap;
  border-bottom: 1px solid var(--color-stroke-lighter);
  font-family: var(--font-heading); font-weight: 700; font-size: 12px; line-height: 16px; color: #4c4f59;
}
.lw-table th.sortable { cursor: pointer; user-select: none; }
.lw-table th.sortable img { vertical-align: middle; margin-left: 4px; }
.lw-table th:nth-child(1), .lw-table td:nth-child(1) { width: 103px; min-width: 103px; }
.lw-table th:nth-child(2), .lw-table td:nth-child(2) { width: 155px; min-width: 155px; }
.lw-table th:nth-child(3), .lw-table td:nth-child(3) { width: 150px; min-width: 150px; }
.lw-table th:nth-child(4), .lw-table td:nth-child(4) { width: 80px; min-width: 80px; }
.lw-table th:nth-child(5), .lw-table td:nth-child(5) { width: 96px; min-width: 96px; }
.lw-table th:nth-child(6), .lw-table td:nth-child(6) { width: 118px; min-width: 118px; }
.lw-table th:nth-child(7), .lw-table td:nth-child(7) { width: 84px; min-width: 84px; }
.lw-table th:nth-child(8), .lw-table td:nth-child(8) { width: 80px; min-width: 80px; }
.lw-table th:nth-child(9), .lw-table td:nth-child(9) { width: 103px; min-width: 103px; }
.lw-table th:nth-child(10), .lw-table td:nth-child(10) { width: 110px; min-width: 110px; }
.lw-table td {
  padding: 16px 20px 16px 0; white-space: nowrap;
  border-bottom: 1px solid var(--color-stroke-lighter);
  font-family: var(--font-heading); font-weight: 400; font-size: 14px; line-height: 20px; color: var(--color-text-darker);
}
/* STATUS & AKSI pinned kanan — spec eksak Figma (panel 162px: px-10, gap-20, STATUS 73 + AKSI 42) */
.sticky-aksi {
  position: sticky; right: 0; background: #fff; z-index: 2;
  width: 62px; min-width: 62px; max-width: 62px;
  padding-left: 0 !important; padding-right: 10px !important;
}
.sticky-aksi:has(.kebab-menu) { z-index: 30; }
.sticky-status {
  position: sticky; right: 62px; background: #fff; z-index: 2;
  width: 103px; min-width: 103px; max-width: 103px;
  padding-left: 10px !important; padding-right: 20px !important;
  filter: drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.16)); /* eksak Figma */
}
.lw-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 79px; padding: 4px 8px; border-radius: 99px;
  font-family: var(--font-heading); font-weight: 600; font-size: 11px; line-height: normal;
  white-space: nowrap;
}
.lw-actions { display: flex; align-items: center; gap: 6px; }
.lw-icon-btn {
  display: flex; align-items: center; justify-content: center;
  width: 20px; height: 20px; padding: 0;
  background: none; border: none; border-radius: 4px; cursor: pointer;
}
.lw-icon-btn:hover { background: #f3f4f6; }
.lw-menu-anchor { position: relative; }
.kebab-menu {
  position: absolute; right: 0; top: 26px; z-index: 20;
  display: flex; flex-direction: column; gap: 4px; width: 156px; padding: 5px 0;
  background: #fff; border-radius: 8px;
  box-shadow: 0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -1px rgba(0,0,0,0.06);
}
.kebab-item {
  display: flex; align-items: center; gap: 10px; width: calc(100% - 10px); margin: 0 5px;
  padding: 6px 8px; background: none; border: none; border-radius: 6px; cursor: pointer;
  font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px; color: var(--color-text-default); white-space: nowrap;
}
.kebab-item:hover { background: #f3f4f6; }
.kebab-item--danger { color: #c93f2a; }
.kebab-divider { width: 100%; margin: 0; border: none; border-top: 1px solid #e6e6e7; }
.lw-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 0; }
.lw-empty p { margin: 0; font-family: var(--font-heading); font-size: 14px; color: var(--color-text-lighter); }

/* Footer/pagination */
.lw-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 20px; }
.lw-footer__info { font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: var(--color-text-lighter); }
/* Pagination — spec eksak Figma 101:336: 3 grup gap-25, dalam grup gap-8;
   panah 32px border #e6e6e7 radius-18 (bulat); angka 32px radius-6 Inter SemiBold 14 */
.lw-pager { display: flex; align-items: center; gap: 25px; }
.lw-pg-group { display: flex; align-items: center; gap: 8px; }
.lw-pg-circle {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0;
  background: #fff; border: 1px solid #e6e6e7; border-radius: 18px; cursor: pointer;
}
.lw-pg-circle:hover { border-color: var(--color-brand-primary); }
.lw-pg-num {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 6px; cursor: pointer;
  font-family: var(--font-ui); font-weight: 600; font-size: 14px; color: var(--color-text-body);
}
.lw-pg-num--active { background: var(--color-brand-primary); border: none; color: #fff; }
.lw-pg-num:hover:not(.lw-pg-num--active) { border-color: var(--color-brand-primary); }
.lw-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(17, 24, 39, 0.5); padding: 24px; }
.lw-modal { display: flex; flex-direction: column; gap: 16px; width: 468px; max-width: 100%; padding: 24px; background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px; box-shadow: 0px 1px 3px rgba(0,0,0,0.1), 0px 1px 2px rgba(0,0,0,0.06); }
.lw-modal__head { display: flex; align-items: center; justify-content: space-between; }
.lw-modal__head h3 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; line-height: 28px; color: var(--color-text-default); }
.lw-modal__close { display: flex; padding: 4px; background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 99px; cursor: pointer; }
.lw-modal__body { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px; color: var(--color-text-default); }
.lw-modal__actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.lw-btn-sm { height: 40px; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; }
.lw-btn-sm--ghost { background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.lw-btn-sm--danger { background: var(--color-feedback-danger); border: none; color: #fff; }
.lw-toast { position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 70; padding: 12px 16px; border-radius: 12px; background: #fafffb; border: 1px solid var(--color-feedback-success); font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: #33893c; filter: drop-shadow(0px 8px 12px rgba(0, 0, 0, 0.08)); }
</style>
