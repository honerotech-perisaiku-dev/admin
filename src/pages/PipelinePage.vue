<script setup>
/**
 * PipelinePage — ATS: pilih lowongan untuk melihat pipeline kandidat.
 * Figma: 149:16116 (list) · 152:18475 (empty) · 152:17949 (filtered+chips) · 152:17740 (panel filter).
 * Note for Engineer (152:17734): hanya job berstatus NON-DRAFT yang tampil.
 */
import { ref as vueRef, computed, onMounted, watch } from 'vue'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import SelectField from '../components/SelectField.vue'
import { api, ref as refdata, isLoggedIn, STATUS_LABEL, WORK_TYPE_LABEL } from '../lib/api.js'
import icSearch from '../assets/icon-search.svg'
import icFilter from '../assets/icon-filter.svg'
import icMapPin from '../assets/icon-map-pin.svg'
import icBuilding from '../assets/icon-building.svg'
import icBriefcase from '../assets/icon-briefcase-14.svg'
import icClose from '../assets/icon-close.svg'

/* ── Demo (persis Figma) — dipakai saat belum login/offline ───── */
const DEMO = [
  { id: 'd1', title: 'Backend Engineer', status: 'Diterbitkan', city: 'Jakarta, Indonesia', mode: 'Onsite · Full-time', category: 'Engineering', stats: [12, 5, 3, 1, 0] },
  { id: 'd2', title: 'Product Designer', status: 'Diterbitkan', city: 'Jakarta, Indonesia', mode: 'Onsite · Full-time', category: 'Product', stats: [8, 12, 2, 0, 0] },
  { id: 'd3', title: 'DevOps Lead', status: 'Tutup', city: 'Jakarta, Indonesia', mode: 'Onsite · Full-time', category: 'Engineering', stats: [45, 20, 8, 3, 0] },
  { id: 'd4', title: 'HR Generalist', status: 'Diterbitkan', city: 'Jakarta, Indonesia', mode: 'Onsite · Full-time', category: 'Human Resource', stats: [15, 4, 1, 0, 0] },
]
const STAGES = ['Melamar', 'Penyaringan', 'Wawancara', 'Ditawarkan', 'Diterima']
const STAGE_BG = ['rgba(0,82,255,0.1)', 'rgba(14,165,233,0.1)', 'rgba(245,158,11,0.1)', 'rgba(139,92,246,0.1)', 'rgba(16,185,129,0.1)']

const search = vueRef('')
const apiRows = vueRef(null)
const loading = vueRef(false)

/* ── Filter ───────────────────────────────────────────────────── */
const showFilter = vueRef(false)
const fKategori = vueRef('')
const fLokasi = vueRef('')
const fMode = vueRef('')
const applied = vueRef([]) // [{key, label, value}]
const catOptions = vueRef([])
const cityOptions = vueRef([])
const MODE_OPTIONS = [
  { value: 'WFO', label: 'On-site' }, { value: 'WFH', label: 'Remote' }, { value: 'HYBRID', label: 'Hybrid' },
]

function applyFilter() {
  const chips = []
  if (fKategori.value) chips.push({ key: 'kategori', label: `Kategori Pekerjaan: ${labelOf(catOptions.value, fKategori.value)}`, value: fKategori.value })
  if (fLokasi.value) chips.push({ key: 'lokasi', label: `Lokasi: ${labelOf(cityOptions.value, fLokasi.value)}`, value: fLokasi.value })
  if (fMode.value) chips.push({ key: 'mode', label: `Mode Kerja: ${labelOf(MODE_OPTIONS, fMode.value)}`, value: fMode.value })
  applied.value = chips
  showFilter.value = false
  loadJobs()
}
function removeChip(key) {
  applied.value = applied.value.filter(c => c.key !== key)
  if (key === 'kategori') fKategori.value = ''
  if (key === 'lokasi') fLokasi.value = ''
  if (key === 'mode') fMode.value = ''
  loadJobs()
}
function clearAll() { fKategori.value = ''; fLokasi.value = ''; fMode.value = ''; applied.value = []; loadJobs() }
const labelOf = (opts, v) => (opts.find(o => o.value === v) || {}).label || v

/* ── Data ─────────────────────────────────────────────────────── */
async function loadJobs() {
  if (!isLoggedIn()) return
  loading.value = true
  try {
    const params = { size: 50 }
    if (search.value) params.q = search.value
    if (fKategori.value) params.jobCategoryId = fKategori.value
    if (fLokasi.value) params.cityId = fLokasi.value
    if (fMode.value) params.workType = fMode.value
    const r = await api.jobs(params)
    const items = (r?.data || []).filter(j => j.status !== 'DRAFT') // note desainer: non-draft only
    apiRows.value = items.map(j => ({
      id: j.id,
      title: j.title,
      status: STATUS_LABEL[j.status] || j.status,
      city: j.cityName || j.city?.name || '-',
      mode: [WORK_TYPE_LABEL[j.workType] || j.workType, j.employmentType ? cap(j.employmentType) : null].filter(Boolean).join(' · '),
      category: j.jobCategoryName || j.jobCategory?.name || '-',
      // BE belum sediakan hitungan per-tahap di list (lihat API-GAPS #14) — sementara Melamar = applicantCount
      stats: [j.applicantCount ?? 0, 0, 0, 0, 0],
    }))
  } catch { /* fallback demo */ } finally { loading.value = false }
}
const cap = s => s.charAt(0) + s.slice(1).toLowerCase().replace('_', '-')

const rows = computed(() => {
  if (apiRows.value) return apiRows.value
  const q = search.value.trim().toLowerCase()
  let out = DEMO
  if (q) out = out.filter(r => r.title.toLowerCase().includes(q))
  const kat = applied.value.find(c => c.key === 'kategori')
  if (kat) out = out.filter(r => r.category.toLowerCase() === labelOf(catOptions.value, kat.value).toLowerCase())
  const mode = applied.value.find(c => c.key === 'mode')
  if (mode) out = out.filter(r => r.mode.toLowerCase().includes(labelOf(MODE_OPTIONS, mode.value).toLowerCase()))
  return out
})

let t = null
watch(search, () => { clearTimeout(t); t = setTimeout(loadJobs, 350) })

onMounted(async () => {
  loadJobs()
  try {
    const [cats, cities] = await Promise.all([refdata('jobCategories'), refdata('cities')])
    catOptions.value = cats.map(c => ({ value: c.id, label: c.name }))
    cityOptions.value = cities.map(c => ({ value: c.id, label: c.name }))
  } catch {
    catOptions.value = ['Engineering', 'Product', 'Human Resource'].map(s => ({ value: s, label: s }))
    cityOptions.value = [{ value: 'jakarta', label: 'Jakarta, Indonesia' }]
  }
})

function openPipeline(row) {
  sessionStorage.setItem('pt_pipe_job', JSON.stringify(row))
  location.hash = '/pipeline/detail'
}
</script>

<template>
  <div class="pp-page" @click="showFilter = false">
    <DashSidebar active="pipeline" />
    <div class="pp-main">
      <TopBar />
      <div class="pp-title-row">
        <h1 class="pp-title">Pipeline</h1>
        <p class="pp-subtitle">Pilih lowongan untuk melihat pipeline kandidat</p>
      </div>
      <div class="pp-content">
        <div class="pp-toolbar-row">
          <div class="pp-search">
            <span class="pp-search__icon"><img :src="icSearch" alt="" width="13" height="13" /></span>
            <input v-model="search" type="text" placeholder="Cari posisi lowongan..." />
          </div>
          <div class="pp-filter-wrap" @click.stop>
            <button type="button" class="pp-filter-btn" @click="showFilter = !showFilter">
              <span>Filter</span>
              <img :src="icFilter" alt="" width="11" height="9" />
            </button>
            <!-- Panel Filter (152:17740) -->
            <div v-if="showFilter" class="pp-filter-panel">
              <div class="pp-filter-panel__head">
                <h2>Filter</h2>
                <button type="button" class="pp-filter-panel__close" aria-label="Tutup" @click="showFilter = false">
                  <img :src="icClose" alt="" width="10" height="10" />
                </button>
              </div>
              <div class="pp-filter-panel__fields">
                <SelectField v-model="fKategori" label="Kategori Pekerjaan" name="f-kat" placeholder=" " :options="catOptions" />
                <SelectField v-model="fLokasi" label="Lokasi" name="f-lok" placeholder=" " :options="cityOptions" />
                <SelectField v-model="fMode" label="Mode Kerja" name="f-mode" placeholder=" " :options="MODE_OPTIONS" />
              </div>
              <div class="pp-filter-panel__foot">
                <button type="button" class="pp-btn pp-btn--outline-grey" @click="showFilter = false">Kembali</button>
                <button type="button" class="pp-btn pp-btn--primary" @click="applyFilter">Simpan</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Chips filter aktif (152:18198) -->
        <div v-if="applied.length" class="pp-chips">
          <span class="pp-chips__label">Filter Aktif :</span>
          <span v-for="c in applied" :key="c.key" class="pp-chip">
            <span class="pp-chip__text">{{ c.label }}</span>
            <button type="button" class="pp-chip__x" :aria-label="`Hapus ${c.label}`" @click="removeChip(c.key)">
              <img :src="icClose" alt="" width="8" height="8" />
            </button>
          </span>
          <button type="button" class="pp-chips__clear" @click="clearAll">Hapus Semua</button>
        </div>

        <div class="pp-list" :class="{ 'pp-list--empty': !rows.length }">
          <!-- Empty state (152:18534) -->
          <div v-if="!rows.length" class="pp-empty">
            <div class="pp-empty__ill">
              <span class="pp-empty__body"></span>
              <span class="pp-empty__handle"></span>
            </div>
            <p class="pp-empty__title">Belum ada lowongan tersedia</p>
            <p class="pp-empty__desc">Saat ini tidak ada lowongan yang cocok<br />dengan pencarian kamu.</p>
          </div>

          <!-- Job rows (152:17284) -->
          <div v-for="r in rows" :key="r.id" class="pp-row">
            <div class="pp-row__left">
              <div class="pp-row__head">
                <h3 class="pp-row__title">{{ r.title }}</h3>
                <span class="pp-badge" :class="r.status === 'Tutup' ? 'pp-badge--closed' : 'pp-badge--published'">{{ r.status }}</span>
              </div>
              <div class="pp-row__meta">
                <span class="pp-meta"><img :src="icMapPin" alt="" width="14" height="14" />{{ r.city }}</span>
                <span class="pp-meta"><img :src="icBuilding" alt="" width="13" height="13" />{{ r.mode }}</span>
                <span class="pp-meta"><img :src="icBriefcase" alt="" width="14" height="14" />{{ r.category }}</span>
              </div>
              <div class="pp-stats">
                <template v-for="(s, i) in STAGES" :key="s">
                  <span v-if="i" class="pp-stats__sep">|</span>
                  <span class="pp-stat">
                    <span class="pp-stat__count" :style="{ background: STAGE_BG[i] }">{{ r.stats[i] }}</span>
                    <span class="pp-stat__label">{{ s }}</span>
                  </span>
                </template>
              </div>
            </div>
            <button type="button" class="pp-btn pp-btn--outline-primary" @click="openPipeline(r)">Lihat Pipeline</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pp-page { display: flex; align-items: stretch; min-height: 100vh; background: var(--color-bg-surface1); }
.pp-main { display: flex; flex-direction: column; gap: 32px; flex: 1; min-width: 0; padding-bottom: 40px; }
.pp-title-row { display: flex; flex-direction: column; gap: 4px; padding: 0 40px; }
.pp-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.pp-subtitle { margin: 0; font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: #64748b; }
.pp-content { display: flex; flex-direction: column; gap: 32px; padding: 0 40px; }

/* Toolbar */
.pp-toolbar-row { display: flex; align-items: flex-start; gap: 10px; width: 100%; }
.pp-search {
  display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; padding: 12px;
  background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
}
.pp-search__icon { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; flex-shrink: 0; }
.pp-search input {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-heading); font-size: 14px; color: var(--color-text-darker);
}
.pp-search input::placeholder { color: #94a3b8; }
.pp-filter-wrap { position: relative; flex-shrink: 0; }
.pp-filter-btn {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  width: 85px; height: 40px; padding: 8px 12px;
  background: #fff; border: 1.5px solid var(--color-stroke-default); border-radius: 20px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; color: var(--color-text-darker);
}
.pp-filter-btn:hover { border-color: var(--color-brand-primary); }

/* Panel filter */
.pp-filter-panel {
  position: absolute; right: 0; top: 48px; z-index: 30;
  display: flex; flex-direction: column; gap: 16px; width: 468px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}
.pp-filter-panel__head { display: flex; align-items: center; justify-content: space-between; }
.pp-filter-panel__head h2 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: var(--color-text-darker); }
.pp-filter-panel__close {
  display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 384px; cursor: pointer;
}
.pp-filter-panel__fields { display: flex; flex-direction: column; gap: 16px; }
.pp-filter-panel__foot { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }

/* Chips */
.pp-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.pp-chips__label { font-family: var(--font-heading); font-weight: 500; font-size: 12px; line-height: 16px; color: var(--color-text-darker); }
.pp-chip {
  display: flex; align-items: center; gap: 8px; height: 24px; padding: 0 4px 0 12px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 999px;
}
.pp-chip__text { font-family: 'Open Sans', sans-serif; font-size: 10px; line-height: 16px; color: #333; white-space: nowrap; }
.pp-chip__x {
  display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; padding: 0; margin-left: 4px;
  background: none; border: none; cursor: pointer;
}
.pp-chips__clear {
  padding: 0; background: none; border: none; cursor: pointer;
  font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 10px; line-height: 14px; color: #c93f2a;
}

/* List */
.pp-list { display: flex; flex-direction: column; gap: 16px; width: 1100px; max-width: 100%; }
.pp-list--empty { align-items: center; justify-content: center; min-height: 420px; }
.pp-row {
  display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 20px;
  background: #fff; border: 1px solid #e2e8f0; border-radius: 12px;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.02));
}
.pp-row__left { display: flex; flex-direction: column; gap: 12px; flex: 1; min-width: 0; }
.pp-row__head { display: flex; align-items: center; gap: 12px; }
.pp-row__title { margin: 0; font-family: var(--font-heading); font-weight: 600; font-size: 16px; line-height: 24px; color: var(--color-text-body); white-space: nowrap; }
.pp-badge { padding: 4px 8px; border-radius: 99px; font-family: var(--font-heading); font-weight: 600; font-size: 11px; white-space: nowrap; }
.pp-badge--published { background: #d1fae5; color: #065f46; }
.pp-badge--closed { background: #fee2e2; color: #991b1b; }
.pp-row__meta { display: flex; align-items: flex-start; gap: 14px; }
.pp-meta { display: flex; align-items: center; gap: 4px; font-family: var(--font-ui); font-size: 12px; color: #475569; white-space: nowrap; }
.pp-stats { display: flex; align-items: center; gap: 16px; width: 100%; }
.pp-stat { display: flex; align-items: center; gap: 4px; }
.pp-stat__count { padding: 2px 6px; border-radius: 4px; font-family: var(--font-heading); font-weight: 700; font-size: 12px; color: #374151; white-space: nowrap; }
.pp-stat__label { font-family: var(--font-heading); font-size: 12px; color: #475569; white-space: nowrap; }
.pp-stats__sep { font-family: var(--font-ui); font-size: 12px; color: #647396; }

/* Empty state */
.pp-empty { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 320px; overflow: hidden; }
.pp-empty__ill {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  width: 120px; height: 46px; border-radius: 60px; background: #f0f2ff; overflow: hidden;
}
.pp-empty__body { width: 48px; height: 36px; border-radius: 4px; background: #6b6efa; flex-shrink: 0; }
.pp-empty__handle { width: 24px; height: 10px; border-radius: 4px; background: rgba(107, 110, 250, 0.5); flex-shrink: 0; }
.pp-empty__title { margin: 0; font-family: var(--font-ui); font-weight: 600; font-size: 18px; color: #1a1a26; text-align: center; }
.pp-empty__desc { margin: 0; font-family: var(--font-ui); font-size: 14px; color: #787d8c; text-align: center; }

/* Buttons */
.pp-btn { cursor: pointer; font-family: var(--font-heading); font-weight: 700; }
.pp-btn--outline-primary {
  width: 132px; height: 40px; padding: 8px 12px; flex-shrink: 0;
  background: #fff; border: 1.5px solid var(--color-brand-primary); border-radius: 20px;
  font-size: 14px; line-height: 20px; color: var(--color-brand-primary); text-align: center;
}
.pp-btn--outline-primary:hover { background: #ebf2ff; }
.pp-btn--outline-grey {
  padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); border-radius: 20px;
  font-size: 16px; line-height: 24px; color: var(--color-text-darker);
}
.pp-btn--primary {
  width: 121px; height: 40px; padding: 8px 12px;
  background: var(--color-brand-primary); border: none; border-radius: 20px;
  font-size: 16px; line-height: 24px; color: #fff;
}
.pp-btn--primary:hover { background: #0044d2; }
</style>
