<script setup>
/**
 * AddJobPage — Buat Lowongan Baru (Figma 101:651, section "Add New Job Posting" 136:246).
 * Spec Figma:
 * - Metode Lamaran (306:3277): "In App" | "External Link (Redirect)" → bila External, muncul field URL Redirect.
 * - Skill Tags (306:3278): ketik → autocomplete dropdown → jadi chip (bg #f6f4f4, x utk hapus).
 * - Kembali (note 136:13140): form TIDAK disimpan → modal konfirmasi (136:13098) → kembali ke list.
 * - Toast (136:5196/5204): sukses hijau / gagal merah — "Lowongan berhasil/gagal disimpan sebagai draft" dsb.
 */
import { reactive, ref, computed, onMounted } from 'vue'
import { api, ref as refdata, WORK_TYPE_VALUE, APPLY_METHOD_VALUE, EMPLOYMENT_TYPES, isLoggedIn } from '../lib/api.js'
import DashSidebar from '../components/dashboard/DashSidebar.vue'
import TopBar from '../components/TopBar.vue'
import bell from '../assets/icon-bell.svg'
import avatarBudi from '../assets/avatar-budi.png'
import icSearch from '../assets/icon-search.svg'
import icCalendar from '../assets/icon-calendar-sm.svg'
import icClose from '../assets/icon-close.svg'
import icCheckSm from '../assets/icon-check-sm.svg'

const props = defineProps({
  mode: { type: String, default: 'add' },            // 'add' | 'edit'
  status: { type: String, default: 'Draf' },         // saat edit: 'Draf' | 'Diterbitkan'
})
const emit = defineEmits(['back'])
const isEdit = props.mode === 'edit'
// Note Figma 136:12970: status "Diterbitkan" → tombol Simpan Sebagai Draft DISABLED
const draftDisabled = isEdit && props.status === 'Diterbitkan'

// Referensi dari API (fallback statis bila offline)
const KATEGORI = ref(['Designer', 'Software Engineer', 'Analyst', 'Marketing'])
const TIPE = EMPLOYMENT_TYPES.map(t => ({ value: t.value, label: t.label }))
const KOTA = ref(['Jakarta', 'Bandung', 'Surabaya'])
const industriDefault = ref('')
onMounted(async () => {
  try {
    const [cats, cits, inds] = await Promise.all([refdata('jobCategories'), refdata('cities'), refdata('industries')])
    if (cats.length) KATEGORI.value = cats.map(c => ({ value: c.id, label: c.name }))
    if (cits.length) KOTA.value = cits.map(c => ({ value: c.id, label: c.name }))
    industriDefault.value = inds[0]?.id || ''
  } catch { /* offline */ }
})
// Skill Tags: autocomplete GET /skills?q= (persis desain 306:3278) — fallback statis
const SKILLS_FALLBACK = ['Figma', 'UI Design', 'Prototyping', 'Vue', 'React', 'Node.js']
const skillResults = ref([])

const form = reactive(props.mode === 'edit'
  ? {
      posisi: 'Backend Engineer', kategori: 'Software Engineer', tipe: 'Full-time', lokasi: 'Jakarta', mode: 'On-site',
      deskripsi: 'Kami sedang mencari Backend Engineer yang berbakat untuk bergabung dengan tim kami.',
      persyaratan: 'Minimal 3 tahun pengalaman sebagai Backend Engineer',
      gajiMin: '8000000', gajiMax: '15000000', metode: 'In App', urlRedirect: '',
      skills: ['Node.js', 'TypeScript', 'PostgreSQL'], batasTanggal: '30/11/2023', kuota: '2',
    }
  : {
      posisi: '', kategori: '', tipe: '', lokasi: '', mode: 'On-site',
      deskripsi: '', persyaratan: '',
      gajiMin: '', gajiMax: '', metode: 'In App', urlRedirect: '',
      skills: [], batasTanggal: '', kuota: '',
    })
const skillQuery = ref('')
const showSkillDrop = ref(false)
const showLeaveModal = ref(false)
const toast = ref(null) // { type: 'success'|'error', text }

const skillOptions = computed(() => {
  const taken = new Set(form.skills.map(x => (x.name || x)))
  if (skillResults.value.length) return skillResults.value.filter(o => !taken.has(o.name)).slice(0, 5)
  return SKILLS_FALLBACK.filter(n => !taken.has(n) && n.toLowerCase().includes(skillQuery.value.toLowerCase())).slice(0, 5).map(n => ({ name: n }))
})
let skillTimer
function searchSkills() {
  clearTimeout(skillTimer)
  skillTimer = setTimeout(async () => {
    try { skillResults.value = await refdata('skills', skillQuery.value) } catch { skillResults.value = [] }
  }, 300)
}
function addSkill(s) { form.skills.push(s); skillQuery.value = ''; showSkillDrop.value = false }
function removeSkill(s) { form.skills = form.skills.filter(x => x !== s) }
function showToast(type, text) {
  toast.value = { type, text }
  setTimeout(() => (toast.value = null), 3000)
}
function toIsoDate(ddmmyyyy) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(ddmmyyyy || '')
  return m ? `${m[3]}-${m[2]}-${m[1]}` : undefined
}
function payload() {
  return {
    title: form.posisi,
    jobCategoryId: form.kategori || undefined,
    employmentType: form.tipe || 'FULL_TIME',
    cityId: form.lokasi || undefined,
    workType: WORK_TYPE_VALUE[form.mode] || 'WFO',
    description: form.deskripsi,
    requirements: form.persyaratan,
    industryId: industriDefault.value || undefined,
    salaryMin: form.gajiMin ? Number(form.gajiMin) : undefined,
    salaryMax: form.gajiMax ? Number(form.gajiMax) : undefined,
    salaryHidden: false,
    quota: form.kuota ? Number(form.kuota) : undefined,
    deadline: toIsoDate(form.batasTanggal),
    applyMethod: APPLY_METHOD_VALUE[form.metode] || 'PLATFORM',
    redirectUrl: form.metode !== 'In App' ? form.urlRedirect : undefined,
    skillIds: form.skills.map(x => x.id).filter(Boolean),
  }
}
const jobId = sessionStorage.getItem('pt_job') || ''
async function saveDraft() {
  if (!isLoggedIn()) return showToast('success', 'Lowongan berhasil disimpan sebagai draft')  // demo
  try {
    if (isEdit && jobId) await api.updateJob(jobId, payload())      // PUT /employer/jobs/:id
    else await api.createJob(payload())                              // POST /employer/jobs (DRAFT)
    showToast('success', 'Lowongan berhasil disimpan sebagai draft')
  } catch (e) { showToast('error', e.details?.[0] ? `${e.details[0].field}: ${e.details[0].message}` : (e.message || 'Lowongan gagal disimpan sebagai draft')) }
}
async function publish() {
  if (!isLoggedIn()) return showToast('success', isEdit ? 'Perubahan lowongan berhasil disimpan' : 'Lowongan berhasil diterbitkan')
  try {
    let id = jobId
    if (isEdit && id) await api.updateJob(id, payload())
    else { const r = await api.createJob(payload()); id = r?.data?.id }
    if (!(isEdit && props.status === 'Diterbitkan')) await api.publishJob(id)   // POST :id/publish (butuh company VERIFIED)
    showToast('success', isEdit ? 'Perubahan lowongan berhasil disimpan' : 'Lowongan berhasil diterbitkan')
    setTimeout(() => emit('back'), 1200)
  } catch (e) { showToast('error', e.details?.[0] ? `${e.details[0].field}: ${e.details[0].message}` : (e.message || 'Lowongan gagal diterbitkan')) }
}
function confirmLeave() { showLeaveModal.value = false; emit('back') } // form tidak disimpan (note desainer)
</script>

<template>
  <div class="aj-page">
    <DashSidebar active="lowongan" />
    <main class="aj-main">
      <TopBar />

      <div class="aj-heading">
        <div class="aj-heading__title-row">
          <button type="button" class="aj-back" aria-label="Kembali" @click="showLeaveModal = true">←</button>
          <h1 class="aj-title">{{ isEdit ? 'Edit Lowongan' : 'Buat Lowongan baru' }}</h1>
        </div>
        <div class="aj-breadcrumb">
          <a class="aj-breadcrumb__link" href="#/lowongan">Daftar Lowongan</a>
          <span class="aj-breadcrumb__sep">›</span>
          <span class="aj-breadcrumb__current">{{ isEdit ? 'Edit Lowongan' : 'Buat Lowongan Baru' }}</span>
        </div>
      </div>

      <div class="aj-card">
        <!-- Informasi Dasar -->
        <section class="aj-section">
          <h2 class="aj-section__title">Informasi Dasar</h2>
          <div v-if="isEdit && status === 'Diterbitkan'" class="aj-field">
            <label class="aj-label">Job ID</label>
            <input class="aj-input aj-input--disabled" value="JOB-19" disabled />
          </div>
          <div class="aj-field">
            <label class="aj-label">Nama Posisi</label>
            <input v-model="form.posisi" class="aj-input" maxlength="100" placeholder="Contoh: Senior Product Designer" />
            <span class="aj-counter">{{ form.posisi.length }} / 100</span>
          </div>
          <div class="aj-row-3">
            <div class="aj-field">
              <label class="aj-label">Kategori Pekerjaan</label>
              <select v-model="form.kategori" class="aj-input aj-select" :class="{ 'aj-select--placeholder': !form.kategori }">
                <option value="" disabled>Pilih kategori pekerjaan</option>
                <option v-for="k in (KATEGORI.value || KATEGORI)" :key="k.value || k" :value="k.value || k">{{ k.label || k }}</option>
              </select>
            </div>
            <div class="aj-field">
              <label class="aj-label">Tipe Pekerjaan</label>
              <select v-model="form.tipe" class="aj-input aj-select" :class="{ 'aj-select--placeholder': !form.tipe }">
                <option value="" disabled>Pilih tipe pekerjaan</option>
                <option v-for="t in TIPE" :key="t.value" :value="t.value">{{ t.label }}</option>
              </select>
            </div>
            <div class="aj-field">
              <label class="aj-label">Lokasi</label>
              <select v-model="form.lokasi" class="aj-input aj-select" :class="{ 'aj-select--placeholder': !form.lokasi }">
                <option value="" disabled>Pilih Kota Lokasi Lowongan</option>
                <option v-for="k in (KOTA.value || KOTA)" :key="k.value || k" :value="k.value || k">{{ k.label || k }}</option>
              </select>
            </div>
          </div>
          <div class="aj-field">
            <label class="aj-label">Mode Kerja</label>
            <div class="aj-radios">
              <label v-for="m in ['On-site', 'Remote', 'Hybrid']" :key="m" class="aj-radio">
                <input v-model="form.mode" type="radio" :value="m" hidden />
                <span class="aj-radio__dot" :class="{ 'aj-radio__dot--on': form.mode === m }"></span>
                <span class="aj-radio__label">{{ m }}</span>
              </label>
            </div>
          </div>
        </section>

        <!-- Deskripsi & Persyaratan -->
        <section class="aj-section">
          <h2 class="aj-section__title">Deskripsi &amp; Persyaratan</h2>
          <div v-for="f in [['deskripsi', 'Deskripsi Pekerjaan'], ['persyaratan', 'Persyaratan']]" :key="f[0]" class="aj-field">
            <label class="aj-label">{{ f[1] }}</label>
            <div class="aj-rte">
              <div class="aj-rte__toolbar">
                <button type="button" class="aj-rte__btn aj-rte__btn--b">B</button>
                <button type="button" class="aj-rte__btn aj-rte__btn--i">I</button>
                <button type="button" class="aj-rte__btn aj-rte__btn--u">U</button>
                <span class="aj-rte__sep"></span>
                <button type="button" class="aj-rte__btn">⒈</button>
                <button type="button" class="aj-rte__btn">☰</button>
                <button type="button" class="aj-rte__btn">≡</button>
                <span class="aj-rte__sep"></span>
                <button type="button" class="aj-rte__btn">🔗</button>
              </div>
              <textarea v-model="form[f[0]]" maxlength="5000" placeholder="Jelaskan posisi ini secara detail..."></textarea>
            </div>
            <span class="aj-counter">{{ form[f[0]].length }} / 5000</span>
          </div>
        </section>

        <!-- Kompensasi & Info Lain -->
        <section class="aj-section">
          <h2 class="aj-section__title">Kompensasi &amp; Info Lain</h2>
          <div class="aj-row-2 aj-row-2--dash">
            <div class="aj-field">
              <label class="aj-label">Rentang Gaji (Minimal)</label>
              <div class="aj-input aj-input--affix">
                <span class="aj-affix">Rp</span>
                <input v-model="form.gajiMin" type="number" placeholder="0" />
                <span class="aj-affix">/ bulan</span>
              </div>
            </div>
            <span class="aj-dash">—</span>
            <div class="aj-field">
              <label class="aj-label">Rentang Gaji (Maksimal)</label>
              <div class="aj-input aj-input--affix">
                <span class="aj-affix">Rp</span>
                <input v-model="form.gajiMax" type="number" placeholder="0" />
                <span class="aj-affix">/ bulan</span>
              </div>
            </div>
          </div>
          <div class="aj-row-2">
            <div class="aj-field">
              <label class="aj-label">Metode Lamaran</label>
              <select v-model="form.metode" class="aj-input aj-select">
                <option>In App</option>
                <option>External Link (Redirect)</option>
              </select>
              <!-- Muncul bila External (spec 306:3277) -->
              <template v-if="form.metode !== 'In App'">
                <label class="aj-label" style="margin-top: 12px">URL Redirect</label>
                <input v-model="form.urlRedirect" class="aj-input aj-input--focus" placeholder="https://example.com/apply" />
              </template>
            </div>
            <div class="aj-field">
              <label class="aj-label">Skill Tags</label>
              <div class="aj-input aj-tags" @click="showSkillDrop = true">
                <img :src="icSearch" alt="" width="16" height="16" />
                <span v-for="s in form.skills" :key="s.id || s" class="aj-tag">
                  {{ s.name || s }}
                  <button type="button" class="aj-tag__x" @click.stop="removeSkill(s)"><img :src="icClose" alt="hapus" width="10" height="10" /></button>
                </span>
                <input v-model="skillQuery" placeholder="Cari dan tambahkan skill..." @focus="showSkillDrop = true" @input="showSkillDrop = true; searchSkills()" />
              </div>
              <div v-if="showSkillDrop && skillOptions.length" class="aj-dropdown">
                <button v-for="(s, i) in skillOptions" :key="s.id || s.name" type="button" class="aj-dropdown__opt" :class="{ 'aj-dropdown__opt--hl': i === 0 }" @click="addSkill(s)">{{ s.name }}</button>
              </div>
            </div>
          </div>
          <div class="aj-row-2">
            <div class="aj-field">
              <label class="aj-label">Batas Tanggal Pelamaran</label>
              <div class="aj-input aj-input--affix">
                <input v-model="form.batasTanggal" placeholder="DD/MM/YYYY" />
                <img :src="icCalendar" alt="" width="13" height="14" />
              </div>
            </div>
            <div class="aj-field">
              <label class="aj-label">Kuota Posisi</label>
              <div class="aj-input aj-input--affix">
                <input v-model="form.kuota" type="number" placeholder="0" />
                <span class="aj-affix">Pelamar</span>
              </div>
            </div>
          </div>
        </section>

        <div class="aj-footer">
          <button type="button" class="aj-btn aj-btn--ghost" @click="showLeaveModal = true">Kembali</button>
          <div class="aj-footer__right">
            <button type="button" class="aj-btn aj-btn--outline" :class="{ 'aj-btn--disabled': draftDisabled }" :disabled="draftDisabled" @click="saveDraft">Simpan Sebagai Draft</button>
            <button type="button" class="aj-btn aj-btn--primary" @click="publish">{{ isEdit && status === 'Diterbitkan' ? 'Simpan Perubahan' : 'Publikasikan' }}</button>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal konfirmasi keluar (Figma 136:13098) -->
    <div v-if="showLeaveModal" class="aj-overlay" @click.self="showLeaveModal = false">
      <div class="aj-modal">
        <div class="aj-modal__head">
          <h3>Apakah Anda yakin?</h3>
          <button type="button" class="aj-modal__close" @click="showLeaveModal = false"><img :src="icClose" alt="" width="16" height="16" /></button>
        </div>
        <p class="aj-modal__body">Semua data yang telah Anda masukkan akan hilang jika Anda meninggalkan formulir ini.</p>
        <div class="aj-modal__actions">
          <button type="button" class="aj-btn-sm aj-btn-sm--ghost" @click="confirmLeave">Batal</button>
          <button type="button" class="aj-btn-sm aj-btn-sm--primary" @click="showLeaveModal = false">Selesaikan Formulir</button>
        </div>
      </div>
    </div>

    <!-- Toast (Figma 136:5196/5204) -->
    <div v-if="toast" class="aj-toast" :class="`aj-toast--${toast.type}`">
      <span class="aj-toast__icon"><img :src="toast.type === 'success' ? icCheckSm : icClose" alt="" width="14" height="14" /></span>
      <span class="aj-toast__text">{{ toast.text }}</span>
      <button type="button" class="aj-toast__close" @click="toast = null"><img :src="icClose" alt="" width="12" height="12" /></button>
    </div>
  </div>
</template>

<style scoped>
.aj-page { display: flex; align-items: stretch; min-height: 100vh; background: #f9f9f9; }
.aj-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; padding-bottom: 40px; }
.aj-topbar { display: flex; align-items: center; justify-content: flex-end; gap: 16px; padding: 20px 40px; background: #fff; }
.aj-topbar__bell { display: flex; padding: 10px; background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 99px; cursor: pointer; }
.aj-topbar__user { display: flex; align-items: center; gap: 12px; }
.aj-topbar__user-text { display: flex; flex-direction: column; align-items: flex-end; }
.aj-topbar__name { font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: #000; }
.aj-topbar__role { font-family: var(--font-ui); font-size: 11px; color: #64748b; }
.aj-topbar__avatar { border-radius: 20px; object-fit: cover; }

.aj-heading { display: flex; flex-direction: column; gap: 6px; padding: 0 40px; }
.aj-heading__title-row { display: flex; align-items: center; gap: 12px; }
.aj-back { background: none; border: none; font-size: 24px; color: var(--color-text-body); cursor: pointer; padding: 0; }
.aj-title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.aj-breadcrumb { display: flex; align-items: center; gap: 8px; padding-left: 36px; font-family: var(--font-heading); font-size: 13px; }
.aj-breadcrumb__link { color: var(--color-brand-accent); text-decoration: none; font-weight: 500; }
.aj-breadcrumb__sep { color: #9ca3af; }
.aj-breadcrumb__current { color: var(--color-text-body); }

.aj-card {
  display: flex; flex-direction: column; gap: 32px; margin: 0 40px; padding: 32px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.aj-section { display: flex; flex-direction: column; gap: 16px; }
.aj-section__title { margin: 0 0 4px; font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: var(--color-text-body); }
.aj-field { position: relative; display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0; }
.aj-label { font-family: var(--font-heading); font-weight: 400; font-size: 12px; line-height: 16px; color: var(--color-text-default); }
.aj-input {
  display: flex; align-items: center; gap: 8px; height: 40px; width: 100%; padding: 0 12px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: var(--radius-input);
  font-family: var(--font-heading); font-size: 12px; color: var(--color-text-darker); outline: none;
}
.aj-input:focus-within, .aj-input:focus { border-color: var(--color-brand-primary); }
.aj-input--focus { border: 1.5px solid var(--color-brand-primary); }
.aj-input::placeholder { color: var(--color-text-lightest); }
.aj-input--affix input { flex: 1; min-width: 0; border: none; outline: none; background: none; font: inherit; color: inherit; }
.aj-input--affix input::placeholder { color: var(--color-text-lightest); }
.aj-affix { color: var(--color-text-darker); font-weight: 500; white-space: nowrap; }
.aj-select { appearance: none; cursor: pointer; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%234c4f59' fill='none' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; }
.aj-select--placeholder { color: var(--color-text-lightest); }
.aj-counter { align-self: flex-end; font-family: 'Open Sans', sans-serif; font-size: 10px; line-height: 16px; color: var(--color-text-lighter); }
.aj-row-3 { display: flex; gap: 16px; }
.aj-row-2 { display: flex; gap: 24px; align-items: flex-start; }
.aj-row-2--dash { align-items: center; }
.aj-dash { color: var(--color-text-lighter); padding-top: 20px; }

.aj-radios { display: flex; gap: 24px; }
.aj-radio { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.aj-radio__dot {
  width: 16px; height: 16px; border-radius: 50%;
  border: 1.5px solid var(--color-stroke-default); background: #fff;
}
.aj-radio__dot--on { border: 5px solid var(--color-brand-accent); } /* oranye sesuai Figma */
.aj-radio__label { font-family: var(--font-heading); font-size: 13px; color: var(--color-text-body); }

.aj-rte { border: 1px solid var(--color-stroke-default); border-radius: var(--radius-input); overflow: hidden; }
.aj-rte__toolbar { display: flex; align-items: center; gap: 4px; padding: 8px 12px; border-bottom: 1px solid var(--color-stroke-lighter); }
.aj-rte__btn { background: none; border: none; padding: 2px 6px; border-radius: 4px; cursor: pointer; font-size: 12px; color: #6b7280; font-family: Georgia, serif; }
.aj-rte__btn:hover { background: #f3f4f6; }
.aj-rte__btn--b { font-weight: 700; }
.aj-rte__btn--i { font-style: italic; }
.aj-rte__btn--u { text-decoration: underline; }
.aj-rte__sep { width: 1px; height: 14px; background: var(--color-stroke-lighter); margin: 0 4px; }
.aj-rte textarea {
  width: 100%; height: 140px; padding: 12px; border: none; outline: none; resize: none;
  font-family: var(--font-heading); font-size: 12px; color: var(--color-text-darker);
}
.aj-rte textarea::placeholder { color: var(--color-text-lightest); }

.aj-tags { flex-wrap: wrap; height: auto; min-height: 40px; padding: 6px 12px; cursor: text; }
.aj-tags input { flex: 1; min-width: 120px; border: none; outline: none; background: none; font: inherit; color: inherit; }
.aj-tags input::placeholder { color: var(--color-text-lighter); }
.aj-tag {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
  background: var(--color-bg-surface2); border: 1px solid var(--color-stroke-lighter); border-radius: 999px;
  font-family: var(--font-ui); font-size: 12px; color: var(--color-text-body); white-space: nowrap;
}
.aj-tag__x { display: flex; background: none; border: none; padding: 0; cursor: pointer; }
.aj-dropdown {
  position: absolute; top: 100%; left: 0; right: 0; z-index: 20; margin-top: 4px;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 12px; overflow: hidden;
}
.aj-dropdown__opt {
  display: block; width: 100%; height: 40px; padding: 0 12px; text-align: left;
  background: #fff; border: none; border-bottom: 1px solid var(--color-stroke-default); cursor: pointer;
  font-family: var(--font-heading); font-size: 12px; color: var(--color-text-default);
}
.aj-dropdown__opt:last-child { border-bottom: none; }
.aj-dropdown__opt--hl, .aj-dropdown__opt:hover { background: #ebf2ff; }

.aj-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; }
.aj-footer__right { display: flex; gap: 16px; }
.aj-btn { height: 48px; padding: 12px 24px; border-radius: var(--radius-button); cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; font-feature-settings: 'lnum' 1, 'tnum' 1; }
.aj-btn--ghost { background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.aj-btn--outline { background: #fff; border: 1.5px solid var(--color-brand-primary); color: var(--color-brand-primary); }
.aj-btn--primary { background: var(--color-brand-primary); border: none; color: #fff; }
.aj-btn--primary:hover { background: #0041cc; }
.aj-btn--disabled { opacity: 0.4; cursor: not-allowed; }
.aj-input--disabled { background: var(--color-bg-surface2); color: var(--color-text-lighter); cursor: not-allowed; }

.aj-overlay { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(17, 24, 39, 0.5); padding: 24px; }
.aj-modal {
  display: flex; flex-direction: column; gap: 16px; width: 426px; max-width: 100%; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -1px rgba(0,0,0,0.06);
}
.aj-modal__head { display: flex; align-items: center; justify-content: space-between; }
.aj-modal__head h3 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; color: var(--color-text-default); }
.aj-modal__close { display: flex; padding: 4px; background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 99px; cursor: pointer; }
.aj-modal__body { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 14px; line-height: 20px; color: var(--color-text-default); }
.aj-modal__actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.aj-btn-sm { height: 40px; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; }
.aj-btn-sm--ghost { background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.aj-btn-sm--primary { background: var(--color-brand-primary); border: none; color: #fff; }

.aj-toast {
  position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 70;
  display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px;
  filter: drop-shadow(0px 8px 12px rgba(0, 0, 0, 0.08));
}
.aj-toast--success { background: #fafffb; border: 1px solid var(--color-feedback-success); }
.aj-toast--error { background: #fef2f2; border: 1px solid #fca5a5; }
.aj-toast__icon { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 12px; }
.aj-toast--success .aj-toast__icon { background: #33893c; }
.aj-toast--error .aj-toast__icon { background: #ef4444; }
.aj-toast__text { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; white-space: nowrap; }
.aj-toast--success .aj-toast__text { color: var(--color-feedback-success); }
.aj-toast--error .aj-toast__text { color: #ef4444; }
.aj-toast__close { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; background: #fff; border-radius: 12px; cursor: pointer; }
.aj-toast--success .aj-toast__close { border: 1px solid #33893c; }
.aj-toast--error .aj-toast__close { border: 1px solid #ef4444; }
</style>
