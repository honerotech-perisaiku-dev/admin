<script setup>
/**
 * DashboardPage — Employer Dashboard (Figma 72:840; empty state 53:367).
 * Satu halaman untuk dua kondisi: data terisi & kosong (empty ditentukan dari data —
 * sesuai desain, kartu menampilkan empty state masing-masing).
 * Navigasi klik (per Note for Engineer) diarahkan via emit/console — sambungkan ke router asli.
 */
import { computed, ref, onMounted } from 'vue'
import { api, STATUS_LABEL, STAGE_LABEL, isLoggedIn } from '../lib/api.js'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import StatCard from '../components/dashboard/StatCard.vue'
import FunnelCard from '../components/dashboard/FunnelCard.vue'
import PopularJobsCard from '../components/dashboard/PopularJobsCard.vue'
import ApplicantsTable from '../components/dashboard/ApplicantsTable.vue'
import InterviewsCard from '../components/dashboard/InterviewsCard.vue'
import bell from '../assets/icon-bell.svg'
import avatarBudi from '../assets/avatar-budi.png'
import avatar1 from '../assets/avatar-1.png'
import avatar2 from '../assets/avatar-2.png'
import avatar3 from '../assets/avatar-3.png'

const props = defineProps({ empty: { type: Boolean, default: false } })

/* ── Data demo (di project utama: dari API) ─────────────────────── */
const FILLED = {
  stats: { activeJobs: 24, unprocessed: 127, totalApplicants: '1.482', avgHiring: '18 Hari' },
  funnel: [
    { label: 'Melamar', count: 180 }, { label: 'Penyaringan', count: 150 },
    { label: 'Wawancara', count: 80 }, { label: 'Ditawarkan', count: 40 },
    { label: 'Diterima', count: 24 }, { label: 'Ditolak', count: 80 },
  ],
  jobs: [
    { title: 'Backend Engineer', createdAt: '12/01/2026', applicants: 34, closeInDays: 5 },
    { title: 'Product Designer', createdAt: '12/01/2026', applicants: 27, closeInDays: 12 },
    { title: 'Sales Excecutive', createdAt: '12/01/2026', applicants: 19, closeInDays: 3 },
    { title: 'Data Analyst', createdAt: '12/01/2026', applicants: 12, closeInDays: 18 },
    { title: 'Product Manager', createdAt: '12/01/2026', applicants: 8, closeInDays: 9 },
  ],
  applicants: [
    { name: 'Ananda Putri', avatar: avatar1, role: 'Manajer Produk Senior', date: '12 Okt 2023', status: 'Penyaringan' },
    { name: 'Rizky Pratama', avatar: avatar1, role: 'Insinyur Backend', date: '11 Okt 2023', status: 'Wawancara' },
    { name: 'Dewi Lestari', avatar: avatar1, role: 'Direktur Kreatif', date: '10 Okt 2023', status: 'Ditawarkan' },
    { name: 'Bambang Wijaya', avatar: avatar1, role: 'Pengembang Full Stack', date: '09 Okt 2023', status: 'Ditolak' },
  ],
  interviews: [
    { name: 'Aditya Wirawan', avatar: avatar1, role: 'Desainer UI/UX', time: '10:00 AM', date: "1 Jul '26" },
    { name: 'Siti Aminah', avatar: avatar2, role: 'Insinyur DevOps', time: '02:30 AM', date: "1 Jul '26" },
    { name: 'Fajar Ramadhan', avatar: avatar3, role: 'Pemimpin Penjualan', time: '04:00 AM', date: "1 Jul '26" },
  ],
}
const EMPTY = {
  stats: { activeJobs: 0, unprocessed: 0, totalApplicants: 0, avgHiring: '0 Hari' },
  funnel: FILLED.funnel.map(s => ({ ...s, count: 0 })),
  jobs: [], applicants: [], interviews: [],
}
const apiData = ref(null)
onMounted(async () => {
  if (!isLoggedIn()) return
  try {
    const [d, apps, itvs] = await Promise.all([
      api.dashboard(),                                            // GET /employer/dashboard
      api.applications({ sort: 'appliedAt', size: 10 }),          // Pelamar Terbaru (tanpa filter status — sesuai note desainer)
      api.interviews({ status: 'SCHEDULED', size: 3 }),           // Wawancara Mendatang
    ])
    const dd = d?.data || {}
    const funnel = dd.applicants?.funnel || {}
    apiData.value = {
      stats: {
        activeJobs: dd.jobs?.byStatus?.PUBLISHED ?? 0,
        unprocessed: dd.applicants?.newLast7Days ?? 0,
        totalApplicants: (dd.applicants?.total ?? 0).toLocaleString('id-ID'),
        avgHiring: `${Math.round(dd.applicants?.avgTimeToHireDays ?? 0)} Hari`,
      },
      funnel: ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED']
        .map(k => ({ label: STAGE_LABEL[k], count: Number(funnel[k] ?? 0) })),
      jobs: (dd.popularJobs || []).map(j => ({
        title: j.title,
        createdAt: j.createdAt ? new Date(j.createdAt).toLocaleDateString('id-ID') : '-',
        applicants: Number(j.applicantCount ?? 0),
        closeInDays: j.deadline ? Math.max(0, Math.ceil((new Date(j.deadline) - Date.now()) / 86400000)) : 0,
      })),
      applicants: (apps?.data || []).map(a => ({
        name: a.talentName || a.name || '-', avatar: avatar1,
        role: a.jobTitle || '-',
        date: a.appliedAt ? new Date(a.appliedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-',
        status: STAGE_LABEL[a.status] || a.status,
      })),
      interviews: (itvs?.data || []).map(i => ({
        name: i.candidateName || i.talentName || '-', avatar: avatar1,
        role: i.jobTitle || '-',
        time: i.scheduledAt ? new Date(i.scheduledAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-',
        date: i.scheduledAt ? new Date(i.scheduledAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: '2-digit' }) : '-',
      })),
    }
  } catch (e) { console.warn('[api dashboard]', e.message) }        // fallback demo
})
const data = computed(() => (props.empty ? EMPTY : (apiData.value || FILLED)))

/* Navigasi per Note for Engineer — halaman List Kandidat belum di-slicing,
   sementara diarahkan ke Pipeline (bagian Manajemen Kandidat yang sudah ada) */
const go = target => {
  const t = String(target)
  if (t === 'post-job') { location.hash = '/lowongan/tambah'; return }
  if (t.startsWith('lowongan')) { location.hash = '/lowongan'; return }
  if (t.startsWith('pipeline/kandidat/')) {
    sessionStorage.setItem('pt_cand', JSON.stringify({ name: t.split('/').pop() }))
    location.hash = '/pipeline/kandidat'
    return
  }
  if (t.startsWith('pipeline/')) {
    sessionStorage.setItem('pt_pipe_job', JSON.stringify({ title: t.split('/').pop(), city: 'Jakarta, Indonesia', mode: 'WFO · Full-time' }))
    location.hash = '/pipeline/detail'
    return
  }
  if (t.startsWith('kandidat/')) {
    sessionStorage.setItem('pt_cand', JSON.stringify({ name: t.split('/').pop() }))
    location.hash = '/pipeline/kandidat'
    return
  }
  // 'list-pelamar' · 'list-kandidat' · 'kandidat' → List Kandidat (belum di-slicing) → Pipeline dulu
  location.hash = '/pipeline'
}
</script>

<template>
  <div class="dash-page">
    <DashSidebar active="dashboard" />
    <main class="dash-main">
      <TopBar />

      <div class="dash-title-row">
        <div class="dash-title-texts">
          <h1 class="dash-title">Dashboard</h1>
          <p class="dash-subtitle">Selamat datang kembali, inilah yang terjadi hari ini.</p>
        </div>
        <button type="button" class="dash-btn dash-btn--outline" @click="go('list-pelamar')">Lihat Pelamar</button>
        <button type="button" class="dash-btn dash-btn--primary" @click="go('post-job')">Post Job</button>
      </div>

      <div class="dash-content">
        <div class="stats-row">
          <StatCard label="Lowongan Aktif" :value="data.stats.activeJobs" :empty="empty" @click="go('lowongan?status=Diterbitkan')" />
          <StatCard label="Lowongan Belum Diproses" :value="data.stats.unprocessed" :empty="empty" @click="go('lowongan?status=Draft')" />
          <StatCard label="Total Pelamar" :value="data.stats.totalApplicants" sub="Total sejak awal" :empty="empty" @click="go('list-kandidat')" />
          <StatCard label="Waktu Hiring Rata-rata" :value="data.stats.avgHiring" sub="Dari yang sudah diterima" :empty="empty" />
        </div>
        <div class="charts-row">
          <FunnelCard :stages="data.funnel" @click="go('kandidat')" @more="go('kandidat')" />
          <PopularJobsCard :jobs="data.jobs" @open="j => go('pipeline/' + j.title)" />
        </div>
        <div class="bottom-row">
          <ApplicantsTable :rows="data.applicants" @open="r => go('pipeline/kandidat/' + r.name)" @all="go('list-kandidat')" />
          <InterviewsCard :items="data.interviews" @open="it => go('kandidat/' + it.name)" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dash-page {
  display: flex; align-items: stretch; min-height: 100vh;
  background: #f9f9f9;
}
.dash-main {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column; gap: 32px; padding-bottom: 40px;
}
.dash-header {
  display: flex; align-items: center; justify-content: flex-end; gap: 16px;
  width: 100%; padding: 20px 40px;
  background: var(--color-bg-default);
}
.dash-header__bell {
  display: flex; align-items: center; justify-content: center;
  padding: 10px; background: #fff; cursor: pointer;
  border: 1px solid var(--color-stroke-lighter); border-radius: 99px;
}
.dash-header__user { display: flex; align-items: center; gap: 12px; }
.dash-header__user-text { display: flex; flex-direction: column; align-items: flex-end; }
.dash-header__name {
  font-family: var(--font-heading); font-weight: 600;
  font-size: 14px; line-height: 20px; color: #000; white-space: nowrap;
}
.dash-header__role { font-family: var(--font-ui); font-weight: 400; font-size: 11px; color: #64748b; }
.dash-header__avatar { border-radius: 20px; object-fit: cover; }

.dash-title-row { display: flex; align-items: flex-start; gap: 10px; padding: 0 40px; width: 100%; }
.dash-title-texts { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.dash-title {
  margin: 0; font-family: var(--font-heading); font-weight: 700;
  font-size: 28px; line-height: 32px; color: var(--color-text-body);
}
.dash-subtitle {
  margin: 0; font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: #64748b;
}
.dash-btn {
  display: flex; align-items: center; justify-content: center;
  width: 161px; height: 48px; padding: 12px 24px;
  border-radius: var(--radius-button); cursor: pointer;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px;
  font-feature-settings: 'lnum' 1, 'tnum' 1;
}
.dash-btn--outline {
  background: var(--color-bg-default); color: var(--color-brand-primary);
  border: 1.5px solid var(--color-brand-primary);
}
.dash-btn--outline:hover { background: var(--color-brand-primary-subtle); }
.dash-btn--primary { background: var(--color-brand-primary); color: #fff; border: none; }
.dash-btn--primary:hover { background: #0041cc; }

.dash-content { display: flex; flex-direction: column; gap: 24px; padding: 0 40px; width: 100%; }
.stats-row { display: flex; gap: 24px; align-items: stretch; width: 100%; }
.charts-row { display: flex; gap: 24px; align-items: stretch; height: 400px; width: 100%; }
.bottom-row { display: flex; gap: 10px; align-items: stretch; width: 100%; }
</style>
