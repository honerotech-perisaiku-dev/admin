<script setup>
/**
 * Register Step 4 — Akun Sedang Diverifikasi (Figma node 18:1036).
 * Layar status setelah dokumen dikirim: semua langkah sidebar aktif.
 */
import RegisterSidebar from '../components/RegisterSidebar.vue'
import illust from '../assets/illust-verifying.png'
import StatusCard from '../components/StatusCard.vue'
import { ref, onMounted } from 'vue'
import { api } from '../lib/api.js'

// GET /employer/company → verificationStatus (PENDING/VERIFIED/REJECTED) + verificationNote
const status = ref('PENDING')
const note = ref('')
onMounted(async () => {
  try {
    const r = await api.getCompany()
    status.value = r?.data?.verificationStatus || 'PENDING'
    note.value = r?.data?.verificationNote || ''
  } catch { /* offline/demo → tetap PENDING */ }
})
</script>

<template>
  <div class="register-page verify-page">
    <RegisterSidebar :active-step="4" />
    <main class="verify-panel">
      <StatusCard v-if="status === 'VERIFIED'" variant="success" @action="() => (location.hash = '/dashboard')" />
      <StatusCard v-else-if="status === 'REJECTED' || status === 'REVISION'" variant="failed" :reason="note || undefined" @action="() => (location.hash = '/register/3')" />
      <div v-else class="verify-card">
        <img class="verify-illust" :src="illust" alt="" width="230" height="230" />
        <div class="verify-texts">
          <p class="verify-title">Akun Sedang Diverifikasi</p>
          <p class="verify-desc">
            Akun Anda sedang dalam proses verifikasi oleh admin. Proses ini membutuhkan
            waktu 1x24 jam. Silakan masuk kembali untuk melihat hasilnya.
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.verify-page {
  background: linear-gradient(90deg, #fce7f3 0%, #e0f2fe 55%, #fef3c7 100%);
}
.verify-panel {
  flex: 1; min-width: 0; align-self: stretch;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 80px 24px;
  background: var(--color-bg-default);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 32px;
  filter: drop-shadow(0px 18px 20px rgba(0, 0, 0, 0.08));
}
.verify-card {
  display: flex; flex-direction: column; align-items: center; gap: 20px;
  width: 520px; max-width: 100%; padding: 40px;
  background: var(--color-bg-default);
}
.verify-illust { display: block; }
.verify-texts { display: flex; flex-direction: column; gap: 8px; text-align: center; width: 100%; }
.verify-title {
  margin: 0;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-darker);
  font-feature-settings: 'lnum' 1, 'tnum' 1;
}
.verify-desc {
  margin: 0;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
</style>
