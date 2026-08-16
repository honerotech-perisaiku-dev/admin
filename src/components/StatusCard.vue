<script setup>
/**
 * StatusCard — kartu hasil verifikasi (Figma "Success" 30:174 & "Failed" 30:293).
 * variant success: ikon check hijau + tombol "Masuk ke Dashboard →"
 * variant failed : ikon X merah + InfoCard alasan/perbaikan + tombol "← Perbaiki"
 */
import checkIcon from '../assets/icon-check-green.svg'
import xIcon from '../assets/icon-x-red.svg'
import arrowRight from '../assets/icon-arrow-right.svg'

defineProps({
  variant: { type: String, default: 'success' },  // success | failed
  reason: { type: String, default: 'SIUP yang diunggah sudah kedaluwarsa. Harap unggah dokumen yang masih berlaku sesuai dengan data perusahaan.' },
})
const emit = defineEmits(['action'])
</script>

<template>
  <div class="status-card" :class="`status-card--${variant}`">
    <div class="status-card__hero">
      <div class="status-card__illustration" :class="variant === 'success' ? 'status-card__illustration--green' : 'status-card__illustration--red'">
        <img :src="variant === 'success' ? checkIcon : xIcon" alt="" width="32" height="32" />
      </div>

      <template v-if="variant === 'success'">
        <div class="status-card__texts">
          <p class="status-card__title">Akun Anda Telah Terverifikasi!</p>
          <p class="status-card__desc">Dokumen legal Anda telah disetujui. Selamat datang di Perisaku!</p>
        </div>
        <button type="button" class="status-card__button" @click="emit('action')">
          Masuk ke Dashboard
          <img :src="arrowRight" alt="" width="16" height="16" />
        </button>
      </template>

      <template v-else>
        <p class="status-card__title">Pendaftaran Anda Ditolak</p>
        <div class="status-card__info">
          <div class="status-card__info-block">
            <p class="status-card__info-heading status-card__info-heading--danger">Alasan Penolakan:</p>
            <p class="status-card__info-body">{{ reason }}</p>
          </div>
          <hr class="status-card__divider" />
          <div class="status-card__info-block">
            <p class="status-card__info-heading">Langkah Perbaikan:</p>
            <p class="status-card__info-body">
              1. Siapkan dokumen yang masih berlaku (SIUP/NIB)<br />
              2. Unggah ulang melalui halaman dokumen<br />
              3. Tim kami akan meninjau ulang dalam 1×24 jam
            </p>
          </div>
        </div>
        <button type="button" class="status-card__button" @click="emit('action')">
          <img class="status-card__arrow-left" :src="arrowRight" alt="" width="16" height="16" />
          Perbaiki
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.status-card {
  display: flex; flex-direction: column; align-items: center;
  width: 520px; max-width: 100%; padding: 40px;
  background: #f9f9f9; border-radius: 16px;
}
.status-card--failed { width: 440px; background: #f9f9f9; }
.status-card__hero { display: flex; flex-direction: column; gap: 20px; align-items: center; width: 100%; }
.status-card__illustration {
  display: flex; align-items: center; justify-content: center;
  width: 80px; height: 80px; border-radius: 24px;
}
.status-card__illustration--green { background: rgba(16, 185, 129, 0.06); }
.status-card__illustration--red { background: rgba(239, 68, 68, 0.06); }
.status-card__texts { display: flex; flex-direction: column; gap: 8px; text-align: center; width: 100%; }
.status-card__title {
  margin: 0; text-align: center; width: 100%;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-darker);
  font-feature-settings: 'lnum' 1, 'tnum' 1;
}
.status-card__desc {
  margin: 0; text-align: center; width: 100%;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
.status-card__info {
  display: flex; flex-direction: column; gap: 20px;
  padding: 20px; background: #fff;
  border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
}
.status-card__info-block { display: flex; flex-direction: column; gap: 8px; width: 353px; max-width: 100%; }
.status-card__info-heading {
  margin: 0;
  font-family: var(--font-heading); font-weight: 600;
  font-size: 14px; line-height: 20px; color: var(--color-text-darker);
}
.status-card__info-heading--danger { color: var(--color-feedback-danger); }
.status-card__info-body {
  margin: 0;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
.status-card__divider { width: 100%; border: none; border-top: 1px solid var(--color-stroke-lighter); margin: 0; }
.status-card__button {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; padding: 16px 0;
  background: var(--color-brand-primary); color: #fff;
  border: none; border-radius: 12px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600;
  font-size: 14px; line-height: 20px;
}
.status-card__button:hover { background: #0041cc; }
.status-card__arrow-left { transform: rotate(180deg); }
</style>
