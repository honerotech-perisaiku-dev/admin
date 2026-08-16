<script setup>
import { computed, onMounted, ref } from 'vue'
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'
import PublicHeader from '../components/PublicHeader.vue'
import pendingFallback from '../assets/company-verification-pending.png'
import rejectedIllustration from '../assets/company-verification-rejected.png'
import verificationLottie from '../assets/company-verification.lottie?url'
import arrowRight from '../assets/icon-arrow-right.svg'
import { api } from '../lib/api.js'

const props = defineProps({
  state: { type: String, default: 'pending' },
})
const currentState = ref(props.state)
const rejectionReason = ref('Dokumen perusahaan yang Anda unggah belum dapat diverifikasi.')
const isRejected = computed(() => currentState.value === 'rejected')

onMounted(async () => {
  if (props.state === 'rejected') return
  try {
    const response = await api.getCompany()
    const status = response?.data?.verificationStatus || response?.data?.status || 'PENDING'
    rejectionReason.value = response?.data?.verificationNote || rejectionReason.value
    if (status === 'VERIFIED' || status === 'APPROVED') {
      location.hash = '/dashboard'
    } else if (status === 'REJECTED' || status === 'REVISION') {
      currentState.value = 'rejected'
    }
  } catch {
    // Preview/offline tetap menampilkan state yang dipilih.
  }
})
</script>

<template>
  <div class="verification-page">
    <PublicHeader />

    <main v-if="!isRejected" class="status-content status-content--pending">
      <div class="pending-animation" :style="{ backgroundImage: `url(${pendingFallback})` }">
        <DotLottieVue class="pending-animation__player" autoplay loop :src="verificationLottie" />
      </div>
      <div class="status-copy status-copy--pending">
        <h1>Selamat! Data perusahaan berhasil tersimpan</h1>
        <p>Data akan diverifikasi masksimal 1 x24jam. Kami akan menghubungi Anda via email</p>
      </div>
      <a class="status-button status-button--pending" href="#/dashboard/empty">
        <span>Masuk ke Dashboard</span>
        <img :src="arrowRight" alt="" width="16" height="16" />
      </a>
    </main>

    <main v-else class="status-content status-content--rejected">
      <img
        class="rejected-illustration"
        :src="rejectedIllustration"
        alt="Verifikasi perusahaan ditolak"
        width="252"
        height="193"
      />
      <div class="status-copy status-copy--rejected">
        <h1>Verifikasi Perusahaan Anda Ditolak</h1>
        <p>Mohon maaf pendaftaran anda belum dapat disetujui</p>
      </div>

      <div class="rejection-card">
        <div class="rejection-card__column">
          <h2>Alasan Penolakan:</h2>
          <p>{{ rejectionReason }}</p>
        </div>
        <span class="rejection-card__divider" aria-hidden="true"></span>
        <div class="rejection-card__column">
          <h2 class="rejection-card__steps-title">Langkah Perbaikan:</h2>
          <ol>
            <li>Periksa kembali dokumen perusahaan Anda.</li>
            <li>Pastikan dokumen masih berlaku dan dapat terbaca.</li>
            <li>Upload ulang dokumen yang sesuai.</li>
          </ol>
        </div>
      </div>

      <a class="status-button status-button--rejected" href="#/onboarding/2">
        <img class="status-button__back" :src="arrowRight" alt="" width="16" height="16" />
        <span>Perbaiki</span>
      </a>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.verification-page { min-height: 100vh; background: #fff; }
.status-content {
  display: flex;
  min-height: calc(100vh - 80px);
  flex-direction: column;
  align-items: center;
  padding: 60px 24px 80px;
  text-align: center;
}
.status-content--pending { gap: 32px; }
.pending-animation {
  width: 282px;
  height: 288px;
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}
.pending-animation__player { width: 282px; height: 288px; }
.status-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.status-copy h1,
.status-copy p { margin: 0; }
.status-copy h1 {
  color: #4c4f59;
  font-size: 28px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.28px;
}
.status-copy p {
  color: #383b46;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}
.status-copy--pending { width: 640px; max-width: 100%; gap: 20px; }
.status-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 48px;
  padding: 12px 24px;
  border-radius: 40px;
  background: #0052ff;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  line-height: 24px;
  text-decoration: none;
}
.status-button--pending { width: 282px; }
.status-content--rejected { padding-top: 48px; }
.rejected-illustration {
  display: block;
  width: 252px;
  height: 193px;
  object-fit: contain;
}
.status-copy--rejected { gap: 12px; margin-top: 24px; }
.rejection-card {
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  gap: 40px;
  width: 788px;
  max-width: 100%;
  margin-top: 32px;
  padding: 24px 40px;
  border: 1px solid #e6e6e7;
  border-radius: 16px;
  background: #fff;
  text-align: left;
}
.rejection-card__column { width: 313px; max-width: 100%; }
.rejection-card h2,
.rejection-card p,
.rejection-card ol { margin: 0; }
.rejection-card h2 {
  color: #cc0e0e;
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
}
.rejection-card__steps-title { color: #4c4f59 !important; }
.rejection-card p,
.rejection-card li {
  color: #383b46;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
}
.rejection-card p { margin-top: 12px; }
.rejection-card ol { margin-top: 12px; padding-left: 18px; }
.rejection-card__divider { width: 1px; height: 100%; background: #e6e6e7; }
.status-button--rejected { width: 267px; margin-top: 32px; }
.status-button__back { transform: rotate(180deg); }
@media (max-width: 720px) {
  .status-content { min-height: calc(100vh - 68px); padding: 40px 20px; }
  .rejection-card { grid-template-columns: 1fr; gap: 24px; padding: 24px; }
  .rejection-card__column { width: auto; }
  .rejection-card__divider { width: 100%; height: 1px; }
}
</style>
