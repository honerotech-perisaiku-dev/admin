<script setup>
/**
 * App — hash router sederhana untuk preview standalone (tanpa dependency).
 * Route auth terbaru mengikuti section Registration Figma 18:484.
 * Di project utama, ganti dengan vue-router.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import LoginPage from './pages/LoginPage.vue'
import RegisterStep1 from './pages/RegisterStep1.vue'
import RegisterStep2 from './pages/RegisterStep2.vue'
import RegisterStep3 from './pages/RegisterStep3.vue'
import EmailVerificationPage from './pages/EmailVerificationPage.vue'
import CompanyVerificationPage from './pages/CompanyVerificationPage.vue'
import StatusCard from './components/StatusCard.vue'
import DashboardPage from './pages/DashboardPage.vue'
import { isLoggedIn } from './lib/api.js'
import LowonganPage from './pages/LowonganPage.vue'
import AddJobPage from './pages/AddJobPage.vue'
import DetailJobPage from './pages/DetailJobPage.vue'
import PipelinePage from './pages/PipelinePage.vue'
import PipelineDetailPage from './pages/PipelineDetailPage.vue'
import AccountProfilePage from './pages/AccountProfilePage.vue'
import CompanyProfilePage from './pages/CompanyProfilePage.vue'

const hash = ref(location.hash || '#/')
const onHash = () => { hash.value = location.hash || '#/' }
onMounted(() => window.addEventListener('hashchange', onHash))
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash))

const go = h => { location.hash = h }
const isDev = import.meta.env.DEV
const showPreviewNav = isDev && new URLSearchParams(location.search).has('previewNav')
const rawRoute = computed(() => hash.value.replace(/^#/, ''))
// Guard sederhana ala website: halaman ber-auth butuh login; login/register dialihkan bila sudah masuk
const AUTH_PREFIXES = ['/dashboard', '/lowongan', '/pipeline', '/settings', '/onboarding']
const route = computed(() => {
  const r = rawRoute.value
  if (!r || r === '/') return isLoggedIn() ? '/dashboard' : '/login'
  if (AUTH_PREFIXES.some(p => r.startsWith(p)) && !isLoggedIn()) return isDev ? r : '/login'
  return r
})

const ROUTES = [
  ['/login', 'Login'],
  ['/register/1', 'Daftar'],
  ['/register/email-sent', 'Verifikasi Email'],
  ['/onboarding/1', 'Onboarding 1'],
  ['/onboarding/2', 'Onboarding 2'],
  ['/onboarding/status', 'Verifikasi Pending'],
  ['/onboarding/rejected', 'Verifikasi Ditolak'],
  ['/result/success', 'Success'],
  ['/result/failed', 'Failed'],
  ['/dashboard', 'Dashboard'],
  ['/dashboard/empty', 'Dash (kosong)'],
  ['/lowongan', 'Lowongan'],
  ['/lowongan/empty', 'Low (kosong)'],
  ['/lowongan/tambah', 'Post Job'],
  ['/lowongan/detail', 'Job Detail'],
  ['/lowongan/edit', 'Edit Job'],
  ['/pipeline', 'Pipeline'],
  ['/pipeline/detail', 'Kanban'],
  ['/pipeline/kandidat', 'Profil Kandidat'],
  ['/settings/akun', 'Profil Saya'],
  ['/settings/perusahaan', 'Profil Persh.'],
]
</script>

<template>
  <!-- Navigasi preview (hanya utk review; tidak ada di desain) -->
  <nav v-if="showPreviewNav" class="preview-nav">
    <a v-for="[path, label] in ROUTES" :key="path" :href="'#' + path"
      class="preview-nav__link" :class="{ 'preview-nav__link--active': route === path }">{{ label }}</a>
  </nav>

  <LoginPage v-if="route === '/login'" @login="go($event || '/dashboard')" />
  <RegisterStep1 v-else-if="route === '/register/1'" @next="go('/register/email-sent')" />
  <EmailVerificationPage v-else-if="route === '/register/email-sent'" />
  <RegisterStep2
    v-else-if="route === '/onboarding/1' || route === '/register/2'"
    @next="go('/onboarding/2')"
    @back="go('/login')"
  />
  <RegisterStep3
    v-else-if="route === '/onboarding/2' || route === '/register/3'"
    @done="go('/onboarding/status')"
    @back="go('/onboarding/1')"
  />
  <CompanyVerificationPage v-else-if="route === '/onboarding/status' || route === '/register/4'" />
  <CompanyVerificationPage v-else-if="route === '/onboarding/rejected'" state="rejected" />
  <div v-else-if="route === '/result/success'" class="result-preview"><StatusCard variant="success" /></div>
  <div v-else-if="route === '/result/failed'" class="result-preview"><StatusCard variant="failed" /></div>
  <DashboardPage v-else-if="route === '/dashboard'" />
  <DashboardPage v-else-if="route === '/dashboard/empty'" empty />
  <LowonganPage v-else-if="route === '/lowongan'" />
  <LowonganPage v-else-if="route === '/lowongan/empty'" empty />
  <AddJobPage v-else-if="route === '/lowongan/tambah'" @back="go('/lowongan')" />
  <AddJobPage v-else-if="route === '/lowongan/edit'" mode="edit" status="Diterbitkan" @back="go('/lowongan')" />
  <AddJobPage v-else-if="route === '/lowongan/edit-draft'" mode="edit" status="Draf" @back="go('/lowongan')" />
  <DetailJobPage v-else-if="route === '/lowongan/detail'" @back="go('/lowongan')" @edit="go('/lowongan/edit')" />
  <PipelinePage v-else-if="route === '/pipeline'" />
  <PipelineDetailPage v-else-if="route === '/pipeline/detail'" />
  <!-- Profil kandidat = popup di atas board (Figma 293:1457) -->
  <PipelineDetailPage v-else-if="route === '/pipeline/kandidat'" open-profile />
  <AccountProfilePage v-else-if="route === '/settings/akun'" />
  <CompanyProfilePage v-else-if="route === '/settings/perusahaan'" />
  <LoginPage v-else @login="go($event || '/dashboard')" />
</template>

<style scoped>
.preview-nav {
  position: fixed; right: 12px; bottom: 12px; z-index: 100;
  display: flex; gap: 4px; padding: 6px;
  background: rgba(17, 24, 39, 0.85); border-radius: 10px;
}
.preview-nav__link {
  padding: 4px 10px; border-radius: 6px;
  font-family: var(--font-ui); font-size: 11px; color: #d1d5db; text-decoration: none;
}
.preview-nav__link:hover { background: rgba(255, 255, 255, 0.1); }
.preview-nav__link--active { background: var(--color-brand-primary); color: #fff; }
.result-preview {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  background: #eef1f5; padding: 24px;
}
</style>
