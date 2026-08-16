<script setup>
import { computed } from 'vue'
import PublicHeader from '../components/PublicHeader.vue'
import illustration from '../assets/verify-email-sent.png'

const email = computed(() => {
  try {
    return JSON.parse(sessionStorage.getItem('pt_reg') || '{}').email || 'budisantoso@gmail.com'
  } catch {
    return 'budisantoso@gmail.com'
  }
})
</script>

<template>
  <div class="verification-page">
    <PublicHeader />
    <main class="verification-content">
      <img
        class="verification-illustration"
        :src="illustration"
        alt="Email verifikasi berhasil dikirim"
        width="248"
        height="186"
      />
      <div class="verification-copy">
        <h1>Link verifikasi berhasil terkirim ke email Anda</h1>
        <p>
          Kami telah mengirimkan link verifikasi ke email <strong>{{ email }}</strong>.
          Silakan cek kotak masuk atau folder spam Anda untuk melanjutkan proses pendaftaran.
        </p>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.verification-page { min-height: 100vh; background: #fff; }
.verification-content {
  display: flex;
  min-height: calc(100vh - 80px);
  flex-direction: column;
  align-items: center;
  gap: 48px;
  padding: 60px 120px 80px;
  text-align: center;
}
.verification-illustration {
  display: block;
  width: 248px;
  height: 186px;
  object-fit: contain;
}
.verification-copy {
  display: flex;
  width: 640px;
  max-width: 100%;
  flex-direction: column;
  gap: 20px;
}
.verification-copy h1 {
  margin: 0;
  color: #4c4f59;
  font-size: 28px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.28px;
}
.verification-copy p {
  margin: 0;
  color: #383b46;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}
.verification-copy strong { font-weight: 700; }
@media (max-width: 720px) {
  .verification-content { min-height: calc(100vh - 68px); padding: 48px 20px; }
}
</style>
