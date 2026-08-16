<script setup>
/**
 * CandidateProfileModal — POPUP profil kandidat ATS di atas board (Figma 293:1457/1458;
 * konten header/section = 330:1882, behaviour 330:1406).
 * - Overlay hitam 30%, panel #f9f9f9 w-1128 radius-6 pad 48/40 (scroll internal)
 * - Aksi per tahap (Behaviour 330:1406): non-INTERVIEW → "Download CV" PRIMER + Hubungi outline;
 *   INTERVIEW belum terjadwal → "Set Jadwal" primer (330:1237); INTERVIEW terjadwal → "Join Meeting"
 *   primer (330:1028) — keduanya + divider dashed + Download CV & Hubungi outline
 * - Tab Detail/Activity Log; Catatan Internal kolaboratif
 */
import { ref, computed, onMounted } from 'vue'
import ScheduleInterviewModal from './ScheduleInterviewModal.vue'
import { api, isLoggedIn, STAGE_LABEL } from '../../lib/api.js'
import icClose from '../../assets/icon-close.svg'
import icChevron from '../../assets/icon-chevron-down.svg'
import icMail from '../../assets/icon-mail-grey.svg'
import icPhone from '../../assets/icon-phone.svg'
import icVideo from '../../assets/icon-video.svg'
import icDownload from '../../assets/icon-download-blue.svg'
import icDownloadWhite from '../../assets/icon-download-white.svg'
import icWaBlue from '../../assets/icon-whatsapp-blue.svg'
import icAward from '../../assets/icon-award.svg'
import icGithub from '../../assets/icon-github.svg'
import icLinkedin from '../../assets/icon-linkedin.svg'
import avatarBig from '../../assets/avatar-budi.png'

const props = defineProps({ initial: { type: Object, default: null } })
const emit = defineEmits(['close'])

const STAGE_BADGE_BG = {
  APPLIED: 'rgba(0,82,255,0.1)', SCREENING: 'rgba(14,165,233,0.1)', INTERVIEW: 'rgba(245,158,11,0.1)',
  OFFERED: 'rgba(139,92,246,0.1)', HIRED: 'rgba(16,185,129,0.1)', REJECTED: 'rgba(248,58,30,0.1)',
}

/* Demo persis Figma */
const cand = ref({
  id: null, name: 'Budi Santoso', stage: 'INTERVIEW', avatar: avatarBig,
  headline: 'Senior Software Engineer dengan 8+ tahun pengalaman di backend development',
  email: 'budisantoso@email.com', phone: '+62 812 3456 7890',
})
const detail = ref({
  experiences: [
    { title: 'Senior Software Engineer', period: 'Jan 2021 - Sekarang', company: 'Gojek', desc: 'Memimpin tim backend 5 orang, mengembangkan microservices architecture untuk payment system.' },
    { title: 'Software Engineer', period: 'Mar 2018 - Des 2020', company: 'Tokopedia', desc: 'Mengembangkan API gateway dan optimasi performa database.' },
    { title: 'Junior Developer', period: 'Jun 2016 - Feb 2018', company: 'Bukalapak', desc: 'Membangun fitur checkout dan integrasi payment gateway.' },
  ],
  educations: [
    { degree: 'S2, Computer Science', period: '2019 - 2021', school: 'Universitas Indonesia' },
    { degree: 'S1, Teknik Informatika', period: '2012 - 2016', school: 'Institut Teknologi Bandung' },
  ],
  skills: ['Go', 'Java', 'Python', 'Kubernetes', 'Docker', 'PostgreSQL', 'Redis', 'gRPC', 'System Design', 'Microservices', 'AWS', 'CI/CD'],
  certifications: ['AWS Solutions Architect', 'Google Cloud Professional'],
  personal: { birthDate: '15-03-1992', gender: 'Laki-laki', domicile: 'Jakarta Selatan' },
  preference: { location: 'Jakarta', workType: 'Hybrid', salary: 'Rp 35.000.000 - Rp 45.000.000 / bln' },
  portfolio: [
    { icon: 'github', label: 'github.com/budisantoso', url: 'https://github.com/budisantoso' },
    { icon: 'linkedin', label: 'linkedin.com/in/budisantoso', url: 'https://linkedin.com/in/budisantoso' },
  ],
})
const notes = ref([
  { author: 'Aditya Rahardjo', when: '2j lalu', text: 'Pengalaman di Gojek sangat relevan dengan stack kita.' },
  { author: 'Adityo', when: 'Kemarin', text: 'Skill system design sangat solid, bisa lanjut interview.' },
])
const history = ref([
  { when: '2j lalu', text: 'Dipindahkan ke tahap Wawancara oleh Aditya Rahardjo' },
  { when: "Jan 3 '26", text: 'Melamar ke posisi Backend Engineer' },
])

const tab = ref('detail')
const stageOpen = ref(false)
const scheduleOpen = ref(false)
const newNote = ref('')
const toastMsg = ref('')
let toastT = null
const toast = m => { toastMsg.value = m; clearTimeout(toastT); toastT = setTimeout(() => { toastMsg.value = '' }, 3500) }

const src = props.initial || (() => { try { return JSON.parse(sessionStorage.getItem('pt_cand') || 'null') } catch { return null } })()
if (src) {
  cand.value = {
    ...cand.value, id: src.id, name: src.name || cand.value.name,
    avatar: src.avatar || avatarBig, phone: src.phone || cand.value.phone,
    stage: src.stage || cand.value.stage,
    interviewAt: src.interviewAt || null, interviewId: src.interviewId || null,
  }
}

onMounted(async () => {
  if (!isLoggedIn() || !cand.value.id) return
  try {
    const r = await api.application(cand.value.id)
    const a = r?.data || {}
    cand.value = {
      ...cand.value,
      stage: a.status || cand.value.stage,
      headline: a.talentHeadline || cand.value.headline,
      email: a.talentEmail || cand.value.email,
      phone: a.talentPhone || cand.value.phone,
    }
    const [n, h] = await Promise.all([api.applicationNotes(cand.value.id).catch(() => null), api.applicationHistory(cand.value.id).catch(() => null)])
    if (n?.data) notes.value = n.data.map(x => ({ author: x.authorName || 'Tim', when: x.createdAt, text: x.content }))
    if (h?.data) history.value = h.data.map(x => ({ when: x.changedAt || x.createdAt, text: x.note || `${STAGE_LABEL[x.fromStatus] || x.fromStatus || '—'} → ${STAGE_LABEL[x.toStatus] || x.toStatus}` }))
  } catch { /* demo */ }
})

async function changeStage(key) {
  stageOpen.value = false
  const prev = cand.value.stage
  cand.value.stage = key
  if (isLoggedIn() && cand.value.id) {
    try { await api.moveApplication(cand.value.id, key); toast(`Dipindahkan ke ${STAGE_LABEL[key]}`) }
    catch (e) { cand.value.stage = prev; toast(e.message || 'Gagal memindahkan tahap') }
  }
}
async function downloadCv() {
  if (!isLoggedIn() || !cand.value.id) { toast('Download CV tersedia setelah terhubung API'); return }
  try {
    const blob = await api.downloadCv(cand.value.id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `CV - ${cand.value.name}.pdf`; a.click()
    URL.revokeObjectURL(url)
  } catch (e) { toast(e.message) }
}
async function joinMeeting() {
  if (!isLoggedIn() || !cand.value.interviewId) { toast('Join meeting tersedia setelah terhubung API'); return }
  try { await api.joinInterview(cand.value.interviewId); toast('Kredensial join diterima') } catch (e) { toast(e.message) }
}
async function onSchedule(payload) {
  scheduleOpen.value = false
  if (isLoggedIn() && cand.value.id) {
    try { await api.scheduleInterview({ applicationId: cand.value.id, ...payload }); toast('Interview terjadwal') }
    catch (e) { toast(e.message || 'Gagal menjadwalkan') }
  } else toast('Interview terjadwal (demo)')
}
async function addNote() {
  const text = newNote.value.trim()
  if (!text) return
  newNote.value = ''
  notes.value.unshift({ author: 'Anda', when: 'Baru saja', text })
  if (isLoggedIn() && cand.value.id) {
    try { await api.addApplicationNote(cand.value.id, text) } catch (e) { toast(e.message) }
  }
}
const waLink = computed(() => `https://wa.me/${(cand.value.phone || '').replace(/\D/g, '')}`)
const close = () => emit('close')
</script>

<template>
  <div class="cp-overlay" @click.self="close">
    <div class="cp-inner" role="dialog" aria-modal="true" @click="stageOpen = false">
      <div class="cp-titlebar">
        <h1>Profile Kandidat</h1>
        <button type="button" class="cp-close" aria-label="Tutup" @click="close">
          <img :src="icClose" alt="" width="14" height="14" />
        </button>
      </div>

      <div class="cp-body">
        <!-- Header card -->
        <div class="cp-card cp-header">
          <img class="cp-header__avatar" :src="cand.avatar" :alt="cand.name" width="120" height="120" />
          <div class="cp-header__info">
            <div class="cp-header__top">
              <div class="cp-header__name-row">
                <h2>{{ cand.name }}</h2>
                <div class="cp-stage" @click.stop>
                  <button
                    type="button" class="cp-stage__badge" :style="{ background: STAGE_BADGE_BG[cand.stage] }"
                    @click="stageOpen = !stageOpen"
                  >
                    {{ STAGE_LABEL[cand.stage] }}
                    <span class="cp-stage__chev"><img :src="icChevron" alt="" width="8" height="4" /></span>
                  </button>
                  <div v-if="stageOpen" class="cp-stage__menu">
                    <button
                      v-for="(label, key) in STAGE_LABEL" :key="key" type="button"
                      class="cp-stage__item" @click="changeStage(key)"
                    >{{ label }}</button>
                  </div>
                </div>
              </div>
              <p class="cp-header__headline">{{ cand.headline }}</p>
            </div>
            <div class="cp-header__contacts">
              <span><img :src="icMail" alt="" width="16" height="16" />{{ cand.email }}</span>
              <span><img :src="icPhone" alt="" width="16" height="16" />{{ cand.phone }}</span>
            </div>
          </div>
          <div class="cp-actions">
            <!-- INTERVIEW terjadwal → Join Meeting (330:1028); belum → Set Jadwal (330:1237) -->
            <button
              v-if="cand.stage === 'INTERVIEW'" type="button" class="cp-btn cp-btn--primary"
              @click="cand.interviewAt ? joinMeeting() : (scheduleOpen = true)"
            >
              <img :src="icVideo" alt="" width="16" height="16" style="filter: brightness(0) invert(1)" />
              {{ cand.interviewAt ? 'Join Meeting' : 'Set Jadwal' }}
            </button>
            <div class="cp-actions__rest" :class="{ 'cp-actions__rest--divided': cand.stage === 'INTERVIEW' }">
              <!-- Non-INTERVIEW: Download CV jadi tombol primer (293:1480) -->
              <button
                type="button" class="cp-btn"
                :class="cand.stage === 'INTERVIEW' ? 'cp-btn--outline' : 'cp-btn--primary'" @click="downloadCv"
              >
                <img :src="cand.stage === 'INTERVIEW' ? icDownload : icDownloadWhite" alt="" width="16" height="16" />Download CV
              </button>
              <a class="cp-btn cp-btn--outline" :href="waLink" target="_blank" rel="noopener">
                <img :src="icWaBlue" alt="" width="16" height="16" />Hubungi Kandidat
              </a>
            </div>
          </div>
        </div>

        <!-- Tab bar -->
        <div class="cp-tabs">
          <button type="button" class="cp-tab" :class="{ 'cp-tab--active': tab === 'detail' }" @click="tab = 'detail'">
            <span>Detail Kandidat</span><i></i>
          </button>
          <button type="button" class="cp-tab" :class="{ 'cp-tab--active': tab === 'log' }" @click="tab = 'log'">
            <span>Activity Log</span><i></i>
          </button>
        </div>

        <div v-if="tab === 'detail'" class="cp-cols">
          <div class="cp-main">
            <div class="cp-card cp-section">
              <h3>Pengalaman Kerja</h3>
              <div class="cp-list">
                <template v-for="(x, i) in detail.experiences" :key="x.title">
                  <hr v-if="i" class="cp-line" />
                  <div class="cp-exp">
                    <div class="cp-exp__head">
                      <span class="cp-exp__title">{{ x.title }}</span>
                      <span class="cp-exp__period">{{ x.period }}</span>
                    </div>
                    <span class="cp-exp__company">{{ x.company }}</span>
                    <p class="cp-exp__desc">{{ x.desc }}</p>
                  </div>
                </template>
              </div>
            </div>
            <div class="cp-card cp-section">
              <h3>Pendidikan</h3>
              <div class="cp-list">
                <template v-for="(x, i) in detail.educations" :key="x.degree">
                  <hr v-if="i" class="cp-line" />
                  <div class="cp-edu">
                    <div class="cp-exp__head">
                      <span class="cp-exp__title">{{ x.degree }}</span>
                      <span class="cp-exp__period">{{ x.period }}</span>
                    </div>
                    <span class="cp-edu__school">{{ x.school }}</span>
                  </div>
                </template>
              </div>
            </div>
            <div class="cp-card cp-section">
              <h3>Skill &amp; Sertifikasi</h3>
              <div class="cp-skills">
                <span v-for="s in detail.skills" :key="s" class="cp-skill">{{ s }}</span>
              </div>
              <div class="cp-certs">
                <span class="cp-label">Sertifikasi</span>
                <span v-for="c in detail.certifications" :key="c" class="cp-cert">
                  <img :src="icAward" alt="" width="18" height="18" />{{ c }}
                </span>
              </div>
            </div>
          </div>

          <div class="cp-side">
            <div class="cp-card cp-section cp-section--sm">
              <h3>Informasi Pribadi</h3>
              <div class="cp-kv"><span class="cp-label">Tanggal Lahir</span><span class="cp-value">{{ detail.personal.birthDate }}</span></div>
              <div class="cp-kv"><span class="cp-label">Jenis Kelamin</span><span class="cp-value">{{ detail.personal.gender }}</span></div>
              <div class="cp-kv"><span class="cp-label">Domisili</span><span class="cp-value">{{ detail.personal.domicile }}</span></div>
            </div>
            <div class="cp-card cp-section">
              <h3>Preferensi Kerja</h3>
              <div class="cp-kv"><span class="cp-label">Lokasi</span><span class="cp-value">{{ detail.preference.location }}</span></div>
              <div class="cp-kv"><span class="cp-label">Tipe Kerja</span><span class="cp-value">{{ detail.preference.workType }}</span></div>
              <div class="cp-kv"><span class="cp-label">Gaji Ekspektasi</span><span class="cp-value">{{ detail.preference.salary }}</span></div>
            </div>
            <div class="cp-card cp-section cp-section--sm">
              <h3>Portofolio</h3>
              <a v-for="p in detail.portfolio" :key="p.url" class="cp-port" :href="p.url" target="_blank" rel="noopener">
                <img :src="p.icon === 'github' ? icGithub : icLinkedin" alt="" width="18" height="18" />
                <span>{{ p.label }}</span>
              </a>
            </div>
            <div class="cp-card cp-section cp-section--sm">
              <h3>Catatan Internal</h3>
              <div v-for="n in notes" :key="n.author + n.text" class="cp-note">
                <p class="cp-note__meta"><strong>{{ n.author }}</strong> · <span>{{ n.when }}</span></p>
                <p class="cp-note__text">{{ n.text }}</p>
              </div>
              <input
                v-model="newNote" type="text" class="cp-note__input" placeholder="Tulis catatan baru..."
                @keydown.enter="addNote"
              />
            </div>
          </div>
        </div>

        <div v-else class="cp-cols">
          <div class="cp-main">
            <div class="cp-card cp-section">
              <h3>Activity Log</h3>
              <div class="cp-list">
                <template v-for="(h, i) in history" :key="h.text">
                  <hr v-if="i" class="cp-line" />
                  <div class="cp-exp">
                    <div class="cp-exp__head">
                      <span class="cp-exp__title cp-exp__title--log">{{ h.text }}</span>
                      <span class="cp-exp__period">{{ h.when }}</span>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ScheduleInterviewModal v-if="scheduleOpen" :name="cand.name" @confirm="onSchedule" @cancel="scheduleOpen = false" />
    <div v-if="toastMsg" class="cp-toast">{{ toastMsg }}</div>
  </div>
</template>

<style scoped>
/* Overlay popup (293:1457): hitam 30%; panel #f9f9f9 w-1128 radius-6 pad 48/40 gap-32 */
.cp-overlay {
  position: fixed; inset: 0; z-index: 85;
  display: flex; justify-content: center; align-items: flex-start;
  background: rgba(0, 0, 0, 0.3); overflow-y: auto; padding: 44px 24px;
}
.cp-inner {
  display: flex; flex-direction: column; gap: 32px;
  width: 1128px; max-width: 100%; padding: 48px 40px;
  background: var(--color-bg-surface1); border-radius: 6px;
}
.cp-titlebar { display: flex; align-items: center; justify-content: space-between; }
.cp-titlebar h1 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.cp-close { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; background: none; border: none; cursor: pointer; }
.cp-body { display: flex; flex-direction: column; gap: 20px; }
.cp-card {
  background: #fff; border: 1px solid #e2e8f0; border-radius: 12px;
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.1)) drop-shadow(0 1px 1px rgba(0, 0, 0, 0.06));
}

/* Header */
.cp-header { display: flex; align-items: center; gap: 32px; padding: 32px; }
.cp-header__avatar { border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.cp-header__info { display: flex; flex-direction: column; gap: 20px; flex: 1; min-width: 0; }
.cp-header__top { display: flex; flex-direction: column; gap: 6px; }
.cp-header__name-row { display: flex; align-items: center; gap: 12px; }
.cp-header__name-row h2 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); white-space: nowrap; }
.cp-stage { position: relative; }
.cp-stage__badge {
  display: flex; align-items: center; gap: 8px; padding: 10px 12px;
  border: 1px solid #e2e8f0; border-radius: 8px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 13px; color: var(--color-text-body); white-space: nowrap;
}
.cp-stage__chev { display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; }
.cp-stage__menu {
  position: absolute; left: 0; top: 44px; z-index: 40;
  display: flex; flex-direction: column; min-width: 150px; padding: 5px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 10px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.cp-stage__item {
  padding: 8px 10px; background: none; border: none; border-radius: 6px; cursor: pointer; text-align: left;
  font-family: var(--font-heading); font-size: 13px; color: var(--color-text-darker);
}
.cp-stage__item:hover { background: #ebf2ff; color: var(--color-brand-primary); }
.cp-header__headline { margin: 0; font-family: var(--font-ui); font-size: 16px; color: var(--color-text-darker); }
.cp-header__contacts { display: flex; align-items: center; gap: 24px; }
.cp-header__contacts span { display: flex; align-items: center; gap: 8px; font-family: var(--font-ui); font-size: 14px; color: var(--color-text-darker); white-space: nowrap; }

/* Actions */
.cp-actions { display: flex; flex-direction: column; gap: 12px; width: 220px; flex-shrink: 0; }
.cp-actions__rest { display: flex; flex-direction: column; gap: 12px; width: 100%; }
.cp-actions__rest--divided { border-top: 1px dashed var(--color-stroke-lighter); padding-top: 10px; }
.cp-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%;
  height: 41px; padding: 0 16px;
  border-radius: 999px; cursor: pointer; text-decoration: none;
  font-family: var(--font-ui); font-weight: 600; font-size: 14px; line-height: 17px; white-space: nowrap;
}
.cp-btn--primary { background: var(--color-brand-primary); border: none; color: #fff; }
.cp-btn--outline { background: #f8fafc; border: 1px solid var(--color-brand-primary); color: var(--color-brand-primary); }

/* Tabs */
.cp-tabs { display: flex; align-items: flex-end; gap: 32px; }
.cp-tab { display: flex; flex-direction: column; gap: 8px; align-items: center; padding: 0; background: none; border: none; cursor: pointer; }
.cp-tab:first-child { width: 120px; }  /* indikator lebih lebar dari teks (330:1924) */
.cp-tab:last-child { width: 96px; }
.cp-tab span { font-family: var(--font-heading); font-weight: 600; font-size: 14px; color: #94a3b8; }
.cp-tab i { width: 100%; height: 3px; border-radius: 2px; background: #e2e8f0; }
.cp-tab--active span { font-weight: 700; color: var(--color-brand-primary); }
.cp-tab--active i { background: var(--color-brand-primary); }

/* Kolom */
.cp-cols { display: flex; align-items: flex-start; gap: 32px; }
.cp-main { display: flex; flex-direction: column; gap: 16px; flex: 1; min-width: 0; }
.cp-side { display: flex; flex-direction: column; gap: 16px; width: 300px; flex-shrink: 0; }
.cp-section { display: flex; flex-direction: column; gap: 20px; padding: 24px; width: 100%; }
.cp-section--sm { padding: 20px; }
.cp-section h3 { margin: 0; font-family: var(--font-ui); font-weight: 700; font-size: 16px; color: var(--color-text-body); }
.cp-list { display: flex; flex-direction: column; gap: 16px; }
.cp-line { width: 100%; height: 0; margin: 0; border: none; border-top: 1px solid #e2e8f0; }
.cp-exp { display: flex; flex-direction: column; gap: 8px; }
.cp-exp__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.cp-exp__title { font-family: var(--font-ui); font-weight: 700; font-size: 15px; color: var(--color-text-body); white-space: nowrap; }
.cp-exp__title--log { white-space: normal; font-weight: 500; font-size: 14px; }
.cp-exp__period { font-family: var(--font-ui); font-size: 13px; color: #94a3b8; white-space: nowrap; }
.cp-exp__company { font-family: var(--font-ui); font-weight: 600; font-size: 14px; color: var(--color-brand-primary); }
.cp-exp__desc { margin: 0; font-family: var(--font-ui); font-size: 14px; line-height: 1.5; color: var(--color-text-darker); }
.cp-edu { display: flex; flex-direction: column; gap: 4px; }
.cp-edu__school { font-family: var(--font-ui); font-size: 14px; color: var(--color-text-darker); }
.cp-skills { display: flex; flex-wrap: wrap; gap: 8px; }
.cp-skill {
  padding: 6px 12px; background: var(--color-bg-surface1); border: 1px solid #e2e8f0; border-radius: 8px;
  font-family: var(--font-ui); font-weight: 500; font-size: 13px; color: var(--color-text-darker); white-space: nowrap;
}
.cp-certs { display: flex; flex-direction: column; gap: 12px; padding-top: 8px; }
.cp-label { font-family: var(--font-ui); font-weight: 600; font-size: 12px; letter-spacing: 0.02em; color: #94a3b8; text-transform: uppercase; }
.cp-certs .cp-label { font-size: 13px; }
.cp-cert { display: flex; align-items: center; gap: 12px; font-family: var(--font-ui); font-size: 14px; color: var(--color-text-body); }
.cp-kv { display: flex; flex-direction: column; gap: 4px; }
.cp-value { font-family: var(--font-ui); font-weight: 500; font-size: 14px; color: var(--color-text-body); }
.cp-port { display: flex; align-items: center; gap: 12px; font-family: var(--font-ui); font-size: 14px; color: var(--color-brand-primary); text-decoration: underline; }
.cp-note { display: flex; flex-direction: column; gap: 6px; padding: 12px; background: #f8fafc; border-radius: 8px; }
.cp-note__meta { margin: 0; font-family: var(--font-ui); font-size: 13px; color: var(--color-text-darker); }
.cp-note__meta strong { font-weight: 700; }
.cp-note__meta span { color: #94a3b8; }
.cp-note__text { margin: 0; font-family: var(--font-ui); font-size: 13px; line-height: 1.4; color: var(--color-text-darker); }
.cp-note__input {
  width: 100%; padding: 12px; background: var(--color-bg-surface1);
  border: 1px solid #e2e8f0; border-radius: 8px; outline: none;
  font-family: var(--font-ui); font-size: 13px; color: var(--color-text-darker);
}
.cp-note__input::placeholder { color: #94a3b8; }
.cp-toast {
  position: fixed; right: 24px; bottom: 24px; z-index: 100; padding: 12px 16px;
  background: #1f2937; border-radius: 10px; color: #fff;
  font-family: var(--font-ui); font-size: 13px;
}
</style>
