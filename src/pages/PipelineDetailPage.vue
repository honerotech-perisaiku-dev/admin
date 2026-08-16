<script setup>
/**
 * PipelineDetailPage — kanban ATS per lowongan (Figma 152:19640).
 * Kolom = tahap pipeline; drag & drop antar kolom = pindah tahap (PATCH status);
 * multi-select (hover checkbox) → Bulk Action Bar: Pindah Tahap / Tolak / Download CV
 * (Note for Engineer 199:8816).
 */
import { ref, computed, onMounted } from 'vue'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import KanbanCard from '../components/ats/KanbanCard.vue'
import ConfirmMoveModal from '../components/ats/ConfirmMoveModal.vue'
import CandidateProfileModal from '../components/ats/CandidateProfileModal.vue'
import BulkMoveModal from '../components/ats/BulkMoveModal.vue'
import ScheduleInterviewModal from '../components/ats/ScheduleInterviewModal.vue'
import { api, isLoggedIn } from '../lib/api.js'
import icSearch from '../assets/icon-search.svg'
import icFilter from '../assets/icon-filter.svg'
import icMapPin from '../assets/icon-map-pin-muted.svg'
import icBriefcase from '../assets/icon-briefcase-muted.svg'
import icBack from '../assets/icon-back-arrow.svg'
import icChevR from '../assets/icon-chevron-right.svg'
import icBulkMove from '../assets/icon-bulk-move.svg'
import icBulkReject from '../assets/icon-bulk-reject.svg'
import icBulkDownload from '../assets/icon-bulk-download.svg'
import icBulkClose from '../assets/icon-bulk-close.svg'
import av1 from '../assets/avatar-1.png'
import av2 from '../assets/avatar-2.png'
import av3 from '../assets/avatar-3.png'
import avB from '../assets/avatar-budi.png'

const AVS = [av1, av2, av3, avB]
const COLS = [
  { key: 'APPLIED', label: 'Melamar' },
  { key: 'SCREENING', label: 'Penyaringan' },
  { key: 'INTERVIEW', label: 'Wawancara' },
  { key: 'OFFERED', label: 'Ditawarkan' },
  { key: 'HIRED', label: 'Diterima' },
  { key: 'REJECTED', label: 'Ditolak' },
]

/* Demo persis Figma 320:3847 (versi kanonik EMP-07) */
const CREATOR = 'Aditya Rahardjo'
const demoCand = (n, i, extra = {}) => ({ id: `${n}-${i}`, name: n, avatar: AVS[i % 4], date: "Jul 14 '26", rating: 4.5, createdBy: CREATOR, ...extra })
const board = ref({
  APPLIED: ['Andi Pratama', 'Rina Wulandari', 'Budi Santoso', 'Maya Putri', 'Sari Dewi', 'Dani Kusuma', 'Dani Kusuma'].map((n, i) => demoCand(n, i)),
  SCREENING: [
    demoCand('Ahmad Fauzi', 0, { date: "Feb 3 '26", dateFirst: true }),
    demoCand('Andi Pratama', 1),
    demoCand('Citra Dewi', 2, { date: "Apr 12 '26", dateFirst: true }),
  ],
  INTERVIEW: [
    demoCand('Dian Pratiwi', 0, { date: "May 20 '26", interviewAt: '10 Jul · 14:00' }),
    demoCand('Eko Saputra', 1, { date: "Jun 5 '26", interviewAt: '10 Jul · 14:00' }),
    demoCand('Eko Saputra', 2, { date: "Jun 5 '26", interviewAt: '10 Jul · 14:00' }),
    demoCand('Fitri Rahma', 3, { needSchedule: true }),
  ],
  OFFERED: [demoCand('Gilang Nugraha', 3, { date: "Aug 9 '26", dateFirst: true })],
  HIRED: [
    demoCand('Hana Permata', 0, { date: "Sep 17 '26", dateFirst: true }),
    demoCand('Irwan Setiawan', 1, { date: "Oct 22 '26", dateFirst: true }),
  ],
  REJECTED: [demoCand('Jaka Pratama', 0, { date: "Nov 30 '26", dateFirst: true, muted: true, createdBy: null })],
})
// Angka header kolom demo mengikuti Figma (12/5/3/1/2/8), walau kartu contohnya lebih sedikit
const demoCounts = { APPLIED: 12, SCREENING: 5, INTERVIEW: 3, OFFERED: 1, HIRED: 2, REJECTED: 8 }
const counts = ref({ ...demoCounts })
const usingApi = ref(false)

const job = ref({ title: 'Backend Engineer', city: 'Jakarta, Indonesia', mode: 'WFO · Full-time' })
try {
  const j = JSON.parse(sessionStorage.getItem('pt_pipe_job') || 'null')
  if (j) job.value = { id: j.id, title: j.title, city: j.city, mode: j.mode }
} catch { /* demo */ }

const search = ref('')
const selected = ref(new Set())

const view = computed(() => {
  const q = search.value.trim().toLowerCase()
  const out = {}
  for (const c of COLS) {
    out[c.key] = q ? board.value[c.key].filter(x => x.name.toLowerCase().includes(q)) : board.value[c.key]
  }
  return out
})
const selectedCands = computed(() => {
  const all = COLS.flatMap(c => board.value[c.key])
  return [...selected.value].map(id => all.find(x => x.id === id)).filter(Boolean)
})

const fmtDate = iso => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getDate()} '${String(d.getFullYear()).slice(2)}`
}
const fmtItv = iso => {
  if (!iso) return null
  const d = new Date(iso)
  return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

async function load() {
  if (!isLoggedIn() || !job.value.id) return
  try {
    const [apps, stats] = await Promise.all([
      api.jobApplications(job.value.id, { size: 200 }),
      api.jobApplicationStats(job.value.id).catch(() => null),
    ])
    const items = apps?.data || []
    const next = { APPLIED: [], SCREENING: [], INTERVIEW: [], OFFERED: [], HIRED: [], REJECTED: [] }
    for (const a of items) {
      const col = next[a.status] || next.APPLIED
      col.push({
        id: a.id,
        name: a.talentName || a.name || 'Kandidat',
        avatar: a.talentAvatarUrl || AVS[col.length % 4],
        date: fmtDate(a.appliedAt),
        rating: a.score ?? null,
        phone: a.talentPhone || null,
        createdBy: a.createdByName || null,
        interviewId: a.interviewId || null,
        interviewAt: fmtItv(a.interviewScheduledAt),
        needSchedule: a.status === 'INTERVIEW' && !a.interviewScheduledAt,
        muted: a.status === 'REJECTED',
        dateFirst: ['SCREENING', 'OFFERED', 'HIRED', 'REJECTED'].includes(a.status),
      })
    }
    board.value = next
    usingApi.value = true
    const s = stats?.data
    counts.value = s
      ? Object.fromEntries(COLS.map(c => [c.key, s[c.key] ?? 0]))
      : Object.fromEntries(COLS.map(c => [c.key, next[c.key].length]))
  } catch { /* tetap demo */ }
}
onMounted(load)

/* ── Interaksi ────────────────────────────────────────────────── */
function toggle(cand) {
  const s = new Set(selected.value)
  s.has(cand.id) ? s.delete(cand.id) : s.add(cand.id)
  selected.value = s
}
function clearSelection() { selected.value = new Set() }

const dragging = ref(null) // {id, name, from}
function onDragStart(e, cand, from) {
  dragging.value = { id: cand.id, name: cand.name, from }
  e.dataTransfer.effectAllowed = 'move'
}
const dragOver = ref(null)
const confirmMove = ref(null) // {ids, name, toKey, variant}
const STAGE_OF = Object.fromEntries(COLS.map(c => [c.key, c.label]))
function onDrop(toKey) {
  dragOver.value = null
  const d = dragging.value
  dragging.value = null
  if (!d || d.from === toKey) return
  // Modal konfirmasi (Figma 190:4296) sebelum benar-benar dipindah
  confirmMove.value = { ids: [d.id], name: d.name, toKey, variant: toKey === 'REJECTED' ? 'danger' : 'primary' }
}
function doConfirmMove() {
  const c = confirmMove.value
  confirmMove.value = null
  if (!c) return
  moveCards(c.ids, null, c.toKey)
  if (c.clearAfter) clearSelection()
}
async function moveCards(ids, fromHint, toKey) {
  // pindahkan lokal (optimistic), lalu PATCH ke BE
  for (const id of ids) {
    for (const c of COLS) {
      const idx = board.value[c.key].findIndex(x => x.id === id)
      if (idx >= 0) {
        const [card] = board.value[c.key].splice(idx, 1)
        card.muted = toKey === 'REJECTED'
        card.needSchedule = toKey === 'INTERVIEW' && !card.interviewAt
        card.dateFirst = ['SCREENING', 'OFFERED', 'HIRED', 'REJECTED'].includes(toKey)
        board.value[toKey].push(card)
        counts.value[c.key] = Math.max(0, (counts.value[c.key] || 0) - 1)
        counts.value[toKey] = (counts.value[toKey] || 0) + 1
        break
      }
    }
  }
  if (usingApi.value) {
    try {
      if (ids.length === 1) await api.moveApplication(ids[0], toKey)
      else await api.bulkMoveApplications(ids, toKey)
    } catch (e) { toast(e.message || 'Gagal memindahkan tahap'); load() }
  }
}

/* Bulk actions (Note 199:8816: Pindah tahap, Tolak, Download CV) */
const showStagePicker = ref(false)
function bulkMove(toKey) {
  showStagePicker.value = false
  moveCards([...selected.value], null, toKey)
  clearSelection()
}
function bulkReject() {
  const first = selectedCands.value[0]
  confirmMove.value = {
    ids: [...selected.value],
    name: selected.value.size === 1 ? first?.name : `${selected.value.size} kandidat`,
    toKey: 'REJECTED', variant: 'danger', clearAfter: true,
  }
}
async function bulkDownloadCv() {
  if (!usingApi.value) { toast('Download CV tersedia setelah terhubung API'); return }
  for (const c of selectedCands.value) {
    try {
      const blob = await api.downloadCv(c.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `CV - ${c.name}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch (e) { toast(`${c.name}: ${e.message}`) }
  }
}

const goBack = () => { location.hash = '/pipeline' }

const toastMsg = ref('')
let toastT = null
function toast(m) { toastMsg.value = m; clearTimeout(toastT); toastT = setTimeout(() => { toastMsg.value = '' }, 3500) }

/* Profil kandidat = POPUP di atas board (Figma 293:1457), bukan halaman terpisah */
const props = defineProps({ openProfile: { type: Boolean, default: false } })
const profileCand = ref(null)
function openCand(cand, stageKey) {
  const c = { ...cand, stage: stageKey || cand.stage }
  sessionStorage.setItem('pt_cand', JSON.stringify(c))
  profileCand.value = c
}
if (props.openProfile) {
  try { profileCand.value = JSON.parse(sessionStorage.getItem('pt_cand') || 'null') || {} } catch { profileCand.value = {} }
}
const scheduleFor = ref(null)
function setJadwal(cand) { scheduleFor.value = cand }
async function onScheduleConfirm(payload) {
  const cand = scheduleFor.value
  scheduleFor.value = null
  if (!cand) return
  const d = new Date(payload.scheduledAt)
  const label = `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  if (usingApi.value) {
    try {
      await api.scheduleInterview({ applicationId: cand.id, ...payload })
      toast('Interview terjadwal')
    } catch (e) { toast(e.message || 'Gagal menjadwalkan interview'); return }
  }
  cand.interviewAt = label
  cand.needSchedule = false
}
async function joinItv(cand) {
  if (!usingApi.value || !cand.interviewId) { toast('Join interview tersedia setelah terhubung API') ; return }
  try { const r = await api.joinInterview(cand.interviewId); toast('Kredensial join diterima'); console.log(r) } catch (e) { toast(e.message) }
}
</script>

<template>
  <div class="pd-page">
    <DashSidebar active="pipeline" />
    <div class="pd-main">
      <TopBar />
      <div class="pd-title-row">
        <div class="pd-title-line">
          <button type="button" class="pd-back" aria-label="Kembali" @click="goBack">
            <img :src="icBack" alt="" width="17" height="23" />
          </button>
          <h1 class="pd-title">Pipeline Detail</h1>
        </div>
        <div class="pd-crumbs">
          <a class="pd-crumbs__link" href="#/pipeline">Daftar Lowongan</a>
          <img :src="icChevR" alt="" width="5" height="8" />
          <span class="pd-crumbs__here">Pipeline Detail</span>
        </div>
      </div>

      <div class="pd-content">
        <div class="pd-wrapper">
          <div class="pd-header">
            <div class="pd-header__left">
              <h2 class="pd-job">{{ job.title }}</h2>
              <div class="pd-job__meta">
                <span class="pd-meta"><img :src="icMapPin" alt="" width="14" height="14" />{{ job.city }}</span>
                <span class="pd-meta"><img :src="icBriefcase" alt="" width="14" height="14" />{{ job.mode }}</span>
              </div>
            </div>
            <div class="pd-header__right">
              <div class="pd-cand-search">
                <span class="pd-cand-search__icon"><img :src="icSearch" alt="" width="10" height="10" /></span>
                <input v-model="search" type="text" placeholder="Cari Kandidat . . ." />
              </div>
              <button type="button" class="pd-filter-btn">
                <span>Filter</span>
                <img :src="icFilter" alt="" width="11" height="9" />
              </button>
            </div>
          </div>

          <div class="pd-board">
            <div
              v-for="c in COLS" :key="c.key" class="pd-col"
              @dragover.prevent="dragOver = c.key" @dragleave="dragOver === c.key && (dragOver = null)" @drop="onDrop(c.key)"
            >
              <div class="pd-col__head">
                <span class="pd-col__head-group">
                  <span class="pd-col__name">{{ c.label }}</span>
                  <span class="pd-col__count" :class="{ 'pd-col__count--danger': c.key === 'REJECTED' }">{{ counts[c.key] ?? view[c.key].length }}</span>
                </span>
              </div>
              <div class="pd-col__track" :class="{ 'pd-col__track--over': dragOver === c.key }">
                <KanbanCard
                  v-for="cand in view[c.key]" :key="cand.id"
                  :cand="cand" :selected="selected.has(cand.id)"
                  @toggle="toggle" @open="cd => openCand(cd, c.key)" @set-jadwal="setJadwal" @join="joinItv"
                  @dragstart="onDragStart($event, cand, c.key)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bulk Action Bar (194:5911) -->
      <div v-if="selected.size" class="pd-bulk">
        <div class="pd-bulk__who">
          <div class="pd-bulk__avatars">
            <img v-for="(c, i) in selectedCands.slice(0, 2)" :key="c.id" :src="c.avatar" alt="" :style="{ marginLeft: i ? '-8px' : 0 }" />
          </div>
          <div class="pd-bulk__count">
            <span class="pd-bulk__n">{{ selected.size }} Kandidat</span>
            <span class="pd-bulk__sub">dipilih</span>
          </div>
        </div>
        <span class="pd-bulk__div"></span>
        <div class="pd-bulk__actions" @click.stop>
          <button type="button" class="pd-bulk-btn pd-bulk-btn--primary" @click="showStagePicker = true">
            <img :src="icBulkMove" alt="" width="15" height="15" />Pindah Tahap
          </button>
          <button type="button" class="pd-bulk-btn pd-bulk-btn--danger" @click="bulkReject">
            <img :src="icBulkReject" alt="" width="15" height="15" />Tolak
          </button>
          <button type="button" class="pd-bulk-btn pd-bulk-btn--grey" @click="bulkDownloadCv">
            <img :src="icBulkDownload" alt="" width="15" height="15" />Download CV
          </button>
        </div>
        <span class="pd-bulk__div"></span>
        <button type="button" class="pd-bulk__close" aria-label="Batalkan pilihan" @click="clearSelection">
          <img :src="icBulkClose" alt="" width="16" height="16" />
        </button>
      </div>

      <!-- Modal konfirmasi pindah / tolak (190:4296) -->
      <ConfirmMoveModal
        v-if="confirmMove" :name="confirmMove.name" :stage="STAGE_OF[confirmMove.toKey]"
        :variant="confirmMove.variant" @confirm="doConfirmMove" @cancel="confirmMove = null"
      />
      <!-- Modal pindah massal (202:8836) -->
      <BulkMoveModal
        v-if="showStagePicker" :count="selected.size"
        @confirm="bulkMove" @cancel="showStagePicker = false"
      />
      <!-- Modal Jadwalkan Interview (320:5209, EMP-07) -->
      <ScheduleInterviewModal
        v-if="scheduleFor" :name="scheduleFor.name"
        @confirm="onScheduleConfirm" @cancel="scheduleFor = null"
      />
      <!-- Popup Profil Kandidat (293:1457) -->
      <CandidateProfileModal v-if="profileCand" :initial="profileCand" @close="profileCand = null" />

      <div v-if="toastMsg" class="pd-toast">{{ toastMsg }}</div>
    </div>
  </div>
</template>

<style scoped>
.pd-page { display: flex; align-items: stretch; min-height: 100vh; background: var(--color-bg-surface1); }
.pd-main { position: relative; display: flex; flex-direction: column; gap: 32px; flex: 1; min-width: 0; padding-bottom: 40px; }
.pd-title-row { display: flex; flex-direction: column; gap: 4px; padding: 0 40px; }
.pd-title-line { display: flex; align-items: center; gap: 10px; }
.pd-back { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; background: none; border: none; cursor: pointer; }
.pd-back img { transform: rotate(90deg); }
.pd-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: #0f172a; }
.pd-crumbs { display: flex; align-items: center; gap: 10px; }
.pd-crumbs__link { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: var(--color-brand-accent); text-decoration: none; }
.pd-crumbs__here { font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: #64748b; }
.pd-content { display: flex; flex-direction: column; padding: 0 40px; }
.pd-wrapper { display: flex; flex-direction: column; width: 100%; border-radius: 9px; }

/* Header job */
.pd-header {
  position: relative; z-index: 1;
  display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 32px;
  background: #fff; border-bottom: 1px solid #e2e8f0; border-radius: 9px 9px 0 0;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.04));
}
.pd-header__left { display: flex; flex-direction: column; gap: 4px; }
.pd-job { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: #0f172a; white-space: nowrap; }
.pd-job__meta { display: flex; align-items: flex-start; gap: 12px; }
.pd-meta { display: flex; align-items: center; gap: 4px; font-family: var(--font-ui); font-size: 12px; color: #475569; white-space: nowrap; }
.pd-header__right { display: flex; align-items: center; gap: 20px; }
.pd-cand-search {
  display: flex; align-items: center; gap: 8px; width: 266px; height: 40px; padding: 0 12px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 12px;
}
.pd-cand-search__icon { display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; flex-shrink: 0; }
.pd-cand-search input {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-heading); font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.pd-cand-search input::placeholder { color: var(--color-text-lightest); }
.pd-filter-btn {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  width: 85px; height: 40px; padding: 8px 12px; flex-shrink: 0;
  background: #fff; border: 1.5px solid var(--color-stroke-default); border-radius: 20px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; color: var(--color-text-darker);
}

/* Board — kolom fix 228.83px (Figma kanban-scroll 1453px), scrollbar custom 8px (Rectangle 320:4220) */
.pd-board {
  display: flex; align-items: flex-start; gap: 16px; padding: 32px 0; width: 100%;
  background: var(--color-bg-surface1); overflow-x: auto;
}
.pd-board::-webkit-scrollbar { height: 8px; }
.pd-board::-webkit-scrollbar-track { background: transparent; }
.pd-board::-webkit-scrollbar-thumb { background: var(--color-stroke-default); border-radius: 99px; }
.pd-col { display: flex; flex-direction: column; gap: 16px; flex: 0 0 228.833px; width: 228.833px; }
.pd-col__head {
  display: flex; align-items: center; justify-content: space-between; width: 100%;
  padding-bottom: 8px; border-bottom: 0.5px solid var(--color-stroke-default);
}
.pd-col__head-group { display: flex; align-items: center; gap: 8px; }
.pd-col__name { font-family: var(--font-heading); font-weight: 700; font-size: 14px; color: var(--color-text-darker); white-space: nowrap; }
.pd-col__count {
  padding: 2px 8px; background: var(--color-bg-surface2); border-radius: 100px;
  font-family: var(--font-heading); font-weight: 700; font-size: 11px; color: var(--color-text-darker); white-space: nowrap;
}
.pd-col__count--danger { background: #ffe4e6; color: var(--color-feedback-danger); }
.pd-col__track {
  display: flex; flex-direction: column; gap: 12px; width: 100%; min-height: 600px; padding: 12px;
  background: #f1f5f9; border-radius: 12px;
}
.pd-col__track--over { outline: 2px dashed var(--color-brand-primary); outline-offset: -2px; }

/* Bulk Action Bar */
.pd-bulk {
  position: fixed; left: 50%; bottom: 28px; transform: translateX(calc(-50% + 130px)); z-index: 60;
  display: flex; align-items: center; gap: 16px; padding: 14.8px 20.8px;
  background: #fff; border: 0.8px solid #e2e8f0; border-radius: 16px;
  filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.18));
}
.pd-bulk__who { display: flex; align-items: center; gap: 10px; width: 161px; }
.pd-bulk__avatars { display: flex; align-items: center; }
.pd-bulk__avatars img {
  width: 28px; height: 28px; border-radius: 50%; border: 1.6px solid #fff; object-fit: cover;
}
.pd-bulk__count { display: flex; flex-direction: column; }
.pd-bulk__n { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: var(--color-text-darker); }
.pd-bulk__sub { font-family: var(--font-ui); font-size: 11px; color: #94a3b8; }
.pd-bulk__div { width: 1px; height: 36px; background: #e2e8f0; }
.pd-bulk__actions { display: flex; align-items: center; gap: 8px; }
.pd-bulk-btn {
  display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 16px;
  border: none; border-radius: 42px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 13px; white-space: nowrap;
}
.pd-bulk-btn--primary { background: var(--color-brand-primary); color: #fff; }
.pd-bulk-btn--danger { background: #ffe4e6; color: var(--color-feedback-danger); }
.pd-bulk-btn--grey { background: #f1f5f9; color: var(--color-text-darker); }
.pd-bulk__close {
  display: flex; align-items: center; justify-content: center; width: 34px; height: 34px;
  background: none; border: none; border-radius: 8px; cursor: pointer;
}
.pd-bulk__close:hover { background: #f1f5f9; }
.pd-toast {
  position: fixed; right: 24px; bottom: 24px; z-index: 80; padding: 12px 16px;
  background: #1f2937; border-radius: 10px; color: #fff;
  font-family: var(--font-ui); font-size: 13px;
}
</style>
