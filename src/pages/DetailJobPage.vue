<script setup>
/**
 * DetailJobPage — Detail Lowongan (Figma 97:397, section "See Job Detail" 136:5250).
 * Header: back + breadcrumb; kanan: hapus (X merah) · duplicate · Edit Lowongan.
 * Kiri: kartu detail (badge status, meta, deskripsi, persyaratan, skill chips biru, kompensasi/kuota/tanggal).
 * Kanan: Statistik Cepat + Pelamar Terbaru (mini tabel + badge status).
 */
import { ref, onMounted } from 'vue'
import { api, ref as refdata, STATUS_LABEL, WORK_TYPE_LABEL, STAGE_LABEL, APPLY_METHOD_LABEL, isLoggedIn } from '../lib/api.js'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import bell from '../assets/icon-bell.svg'
import avatarBudi from '../assets/avatar-budi.png'
import icClose from '../assets/icon-close.svg'
import icDuplicate from '../assets/icon-duplicate.svg'

const emit = defineEmits(['back', 'edit'])
const showDelete = ref(false)
const toast = ref('')

const BADGE = {
  Penyaringan: { bg: '#dbeafe', fg: '#1e40af' },
  Wawancara: { bg: '#fef3c7', fg: '#92400e' },
  Ditawarkan: { bg: '#d1fae5', fg: '#065f46' },
  Ditolak: { bg: '#fee2e2', fg: '#991b1b' },
}
const APPLICANTS_DEMO = [
  { name: 'Ananda Putri', date: '12 Okt 2023', status: 'Penyaringan' },
  { name: 'Rizky Pratama', date: '11 Okt 2023', status: 'Wawancara' },
  { name: 'Dewi Lestari', date: '10 Okt 2023', status: 'Ditawarkan' },
  { name: 'Bambang Wijaya', date: '09 Okt 2023', status: 'Ditolak' },
]
const APPLICANTS = ref(APPLICANTS_DEMO)
// Data lowongan (demo → dioverride API bila ada pt_job & login)
const job = ref({
  title: 'Backend Engineer', status: 'Diterbitkan', city: 'Jakarta, Indonesia',
  meta2: 'Onsite · Full-time', industry: 'Engineering',
  description: 'Kami sedang mencari Backend Engineer yang berbakat untuk bergabung dengan tim kami. Anda akan bertanggung jawab untuk membangun dan memelihara infrastruktur server-side aplikasi kami, memastikan performa tinggi dan responsivitas yang baik.',
  requirements: ['Minimal 3 tahun pengalaman sebagai Backend Engineer', 'Ahli dalam Node.js dan TypeScript', 'Pengalaman dengan database PostgreSQL dan Redis', 'Memahami arsitektur microservices', 'Memiliki kemampuan problem-solving yang kuat'],
  skills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Microservices'],
  salary: 'Rp 8.000.000 – Rp 15.000.000 / bulan', quota: '2 Pelamar',
  createdAt: '12 Okt 2023', deadline: '30 Nov 2023',
})
const stats = ref({ total: 34, hired: 12 })
const jobId = sessionStorage.getItem('pt_job') || ''
onMounted(async () => {
  if (!isLoggedIn() || !jobId) return
  try {
    const [r, apps, cits] = await Promise.all([
      api.job(jobId), api.jobApplications(jobId, { size: 5, sort: 'appliedAt' }), refdata('cities'),
    ])
    const j = r?.data || {}
    const cityName = (cits.find(c => c.id === j.cityId) || {}).name || '-'
    const fmtRp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
    job.value = {
      title: j.title, status: STATUS_LABEL[j.status] || j.status,
      city: cityName + ', Indonesia',
      meta2: `${WORK_TYPE_LABEL[j.workType] || j.workType} · ${j.employmentType || ''}`,
      industry: APPLY_METHOD_LABEL[j.applyMethod] || '',
      description: j.description || '-',
      requirements: String(j.requirements || '').split('\n').filter(Boolean),
      skills: (j.skills || []).map(x => x.name),
      salary: `${fmtRp(j.salaryMin)} – ${fmtRp(j.salaryMax)} / bulan`,
      quota: `${j.quota ?? 0} Pelamar`,
      createdAt: j.createdAt ? new Date(j.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-',
      deadline: j.deadline ? new Date(j.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-',
    }
    APPLICANTS.value = (apps?.data || []).map(a => ({
      name: a.talentName || a.name || '-',
      date: a.appliedAt ? new Date(a.appliedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-',
      status: STAGE_LABEL[a.status] || a.status,
    }))
    stats.value = { total: apps?.meta?.totalElements ?? 0, hired: j.hiredCount ?? 0 }
  } catch (e) { console.warn('[api job detail]', e.message) }
})
async function doDelete() {
  showDelete.value = false
  try { if (isLoggedIn() && jobId) await api.closeJob(jobId) } catch (e) { console.warn(e.message) }
  toast.value = 'Lowongan berhasil dihapus'
  setTimeout(() => { toast.value = ''; emit('back') }, 1200)
}
</script>

<template>
  <div class="dj-page">
    <DashSidebar active="lowongan" />
    <main class="dj-main">
      <TopBar />

      <div class="dj-heading">
        <div class="dj-heading__left">
          <div class="dj-heading__title-row">
            <button type="button" class="dj-back" aria-label="Kembali" @click="emit('back')">←</button>
            <h1 class="dj-title">Detail Lowongan</h1>
          </div>
          <div class="dj-breadcrumb">
            <a class="dj-breadcrumb__link" href="#/lowongan">Daftar Lowongan</a>
            <span class="dj-breadcrumb__sep">›</span>
            <span class="dj-breadcrumb__current">Detail Lowongan</span>
          </div>
        </div>
        <div class="dj-heading__actions">
          <button type="button" class="dj-iconbox dj-iconbox--danger" title="Hapus Lowongan" @click="showDelete = true">✕</button>
          <button type="button" class="dj-iconbox" title="Duplicate Lowongan"><img :src="icDuplicate" alt="" width="16" height="16" /></button>
          <span class="dj-actions-sep"></span>
          <button type="button" class="dj-btn-primary" @click="emit('edit')">Edit Lowongan</button>
        </div>
      </div>

      <div class="dj-content">
        <!-- Kartu detail kiri -->
        <section class="dj-card">
          <div class="dj-card__head">
            <div class="dj-card__titles">
              <h2 class="dj-job-title">{{ job.title }}</h2>
              <div class="dj-meta">
                <span>📍 {{ job.city }}</span>
                <span>🏢 {{ job.meta2 }}</span>
                <span>💼 {{ job.industry }}</span>
              </div>
            </div>
            <span class="dj-badge">{{ job.status }}</span>
          </div>

          <div class="dj-section">
            <h3>Tentang Peran Ini</h3>
            <p>{{ job.description }}</p>
          </div>

          <div class="dj-section">
            <h3>Persyaratan</h3>
            <p><template v-for="(r, i) in job.requirements" :key="i">• {{ r }}<br /></template></p>
          </div>

          <div class="dj-section">
            <h3>Skill Tags</h3>
            <div class="dj-skills">
              <span v-for="s in job.skills" :key="s" class="dj-skill">{{ s }}</span>
            </div>
          </div>

          <div class="dj-grid">
            <div class="dj-section"><h3>Kompensasi</h3><p>{{ job.salary }}</p></div>
            <div class="dj-section"><h3>Jumlah Kuota</h3><p>{{ job.quota }}</p></div>
            <div class="dj-section"><h3>Tanggal Dibuat</h3><p>{{ job.createdAt }}</p></div>
            <div class="dj-section"><h3>Batas tanggal Pelamaran</h3><p>{{ job.deadline }}</p></div>
          </div>
        </section>

        <!-- Panel kanan -->
        <aside class="dj-side">
          <div class="dj-stats">
            <h3 class="dj-stats__title">Statistik Cepat</h3>
            <div class="dj-stats__row">
              <div class="dj-stat"><span class="dj-stat__label">Total Pelamar</span><span class="dj-stat__value">{{ stats.total }}</span></div>
              <div class="dj-stat dj-stat--right"><span class="dj-stat__label">Lulus Seleksi</span><span class="dj-stat__value">{{ stats.hired }}</span></div>
            </div>
          </div>
          <div class="dj-applicants">
            <div class="dj-applicants__head">
              <h3>Pelamar Terbaru</h3>
              <a class="dj-applicants__link" href="#">Lihat Semua Pelamar</a>
            </div>
            <div class="dj-applicants__thead">
              <span class="c-name">NAMA KANDIDAT</span><span class="c-date">TANGGAL MELAMAR</span><span class="c-status">STATUS</span>
            </div>
            <div v-for="a in APPLICANTS" :key="a.name" class="dj-applicants__row">
              <span class="c-name">{{ a.name }}</span>
              <span class="c-date">{{ a.date }}</span>
              <span class="c-status"><span class="dj-mini-badge" :style="{ background: BADGE[a.status].bg, color: BADGE[a.status].fg }">{{ a.status }}</span></span>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <!-- Modal Hapus (Figma 136:14305) -->
    <div v-if="showDelete" class="dj-overlay" @click.self="showDelete = false">
      <div class="dj-modal">
        <div class="dj-modal__head">
          <h3>Hapus Lowongan</h3>
          <button type="button" class="dj-modal__close" @click="showDelete = false"><img :src="icClose" alt="" width="16" height="16" /></button>
        </div>
        <p class="dj-modal__body">Apakah anda yakin ingin menghapus lowongan ini?</p>
        <div class="dj-modal__actions">
          <button type="button" class="dj-btn-sm dj-btn-sm--ghost" @click="showDelete = false">Batal</button>
          <button type="button" class="dj-btn-sm dj-btn-sm--danger" @click="doDelete">Hapus Lowongan</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="dj-toast">✓ {{ toast }}</div>
  </div>
</template>

<style scoped>
.dj-page { display: flex; align-items: stretch; min-height: 100vh; background: #f9f9f9; }
.dj-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; padding-bottom: 40px; }
.dj-topbar { display: flex; align-items: center; justify-content: flex-end; gap: 16px; padding: 20px 40px; background: #fff; }
.dj-topbar__bell { display: flex; padding: 10px; background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 99px; cursor: pointer; }
.dj-topbar__user { display: flex; align-items: center; gap: 12px; }
.dj-topbar__user-text { display: flex; flex-direction: column; align-items: flex-end; }
.dj-topbar__name { font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: #000; }
.dj-topbar__role { font-family: var(--font-ui); font-size: 11px; color: #64748b; }
.dj-topbar__avatar { border-radius: 20px; object-fit: cover; }

.dj-heading { display: flex; align-items: flex-start; justify-content: space-between; padding: 0 40px; gap: 16px; }
.dj-heading__left { display: flex; flex-direction: column; gap: 6px; }
.dj-heading__title-row { display: flex; align-items: center; gap: 12px; }
.dj-back { background: none; border: none; font-size: 24px; color: var(--color-text-body); cursor: pointer; padding: 0; }
.dj-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.dj-breadcrumb { display: flex; gap: 8px; padding-left: 36px; font-family: var(--font-heading); font-size: 13px; }
.dj-breadcrumb__link { color: var(--color-brand-accent); text-decoration: none; font-weight: 500; }
.dj-breadcrumb__sep { color: #9ca3af; }
.dj-breadcrumb__current { color: var(--color-text-body); }
.dj-heading__actions { display: flex; align-items: center; gap: 10px; }
.dj-iconbox {
  display: flex; align-items: center; justify-content: center; width: 40px; height: 40px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 10px; cursor: pointer;
  font-size: 14px; color: var(--color-text-darker);
}
.dj-iconbox--danger { border-color: #fca5a5; color: #ef4444; }
.dj-actions-sep { width: 1px; height: 28px; background: var(--color-stroke-lighter); }
.dj-btn-primary {
  height: 48px; padding: 12px 24px; border: none; border-radius: var(--radius-button); cursor: pointer;
  background: var(--color-brand-primary); color: #fff;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px;
}
.dj-btn-primary:hover { background: #0041cc; }

.dj-content { display: flex; gap: 24px; align-items: flex-start; padding: 0 40px; }
.dj-card {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.dj-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.dj-card__titles { display: flex; flex-direction: column; gap: 6px; }
.dj-job-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.dj-meta { display: flex; gap: 16px; font-family: var(--font-heading); font-size: 13px; color: #64748b; }
.dj-badge {
  padding: 4px 10px; border-radius: 99px; background: #d1fae5; color: #065f46;
  font-family: var(--font-heading); font-weight: 600; font-size: 11px; white-space: nowrap;
}
.dj-section { display: flex; flex-direction: column; gap: 8px; }
.dj-section h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; color: var(--color-text-body); }
.dj-section p { margin: 0; font-family: var(--font-heading); font-size: 14px; line-height: 22px; color: var(--color-text-default); }
.dj-skills { display: flex; flex-wrap: wrap; gap: 10px; }
.dj-skill {
  padding: 6px 14px; border-radius: 99px; background: var(--color-brand-primary-subtle);
  font-family: var(--font-heading); font-weight: 600; font-size: 12px; color: var(--color-brand-primary);
}
.dj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }

.dj-side { display: flex; flex-direction: column; gap: 24px; width: 420px; flex-shrink: 0; }
.dj-stats { display: flex; flex-direction: column; gap: 16px; padding: 24px; background: #f6f4f4; border-radius: 16px; }
.dj-stats__title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 14px; color: var(--color-text-body); }
.dj-stats__row { display: flex; justify-content: space-between; }
.dj-stat { display: flex; flex-direction: column; gap: 4px; }
.dj-stat--right { align-items: flex-end; }
.dj-stat__label { font-family: var(--font-heading); font-size: 12px; color: var(--color-text-lighter); }
.dj-stat__value { font-family: var(--font-heading); font-weight: 700; font-size: 24px; color: var(--color-text-body); }
.dj-applicants {
  display: flex; flex-direction: column; gap: 12px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
}
.dj-applicants__head { display: flex; align-items: center; justify-content: space-between; }
.dj-applicants__head h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 16px; color: var(--color-text-body); }
.dj-applicants__link { font-family: var(--font-heading); font-weight: 600; font-size: 13px; color: var(--color-brand-primary); text-decoration: none; }
.dj-applicants__thead {
  display: flex; padding: 8px 0; border-bottom: 1px solid var(--color-stroke-lighter);
  font-family: var(--font-heading); font-weight: 700; font-size: 11px; color: #4c4f59;
}
.dj-applicants__row { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--color-stroke-lighter); font-family: var(--font-heading); font-size: 13px; color: var(--color-text-darker); }
.c-name { flex: 1; min-width: 0; }
.c-date { width: 120px; flex-shrink: 0; }
.c-status { width: 100px; flex-shrink: 0; }
.dj-mini-badge { padding: 3px 8px; border-radius: 99px; font-family: var(--font-heading); font-weight: 600; font-size: 11px; white-space: nowrap; }

.dj-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(17, 24, 39, 0.5); padding: 24px; }
.dj-modal {
  display: flex; flex-direction: column; gap: 16px; width: 468px; max-width: 100%; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0px 1px 3px rgba(0,0,0,0.1), 0px 1px 2px rgba(0,0,0,0.06);
}
.dj-modal__head { display: flex; align-items: center; justify-content: space-between; }
.dj-modal__head h3 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; line-height: 28px; color: var(--color-text-default); }
.dj-modal__close { display: flex; padding: 4px; background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 99px; cursor: pointer; }
.dj-modal__body { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px; color: var(--color-text-default); }
.dj-modal__actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.dj-btn-sm { height: 40px; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; }
.dj-btn-sm--ghost { background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.dj-btn-sm--danger { background: var(--color-feedback-danger); border: none; color: #fff; }
.dj-toast {
  position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 70;
  padding: 12px 16px; border-radius: 12px; background: #fafffb; border: 1px solid var(--color-feedback-success);
  font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: #33893c;
  filter: drop-shadow(0px 8px 12px rgba(0, 0, 0, 0.08));
}
</style>
