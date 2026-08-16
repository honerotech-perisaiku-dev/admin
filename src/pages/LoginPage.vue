<script setup>
/**
 * Login — Selamat datang kembali (Figma node 30:364).
 * Panel kiri: headline besar; kanan: form email + password.
 */
import { reactive } from 'vue'
import TextField from '../components/TextField.vue'
import briefcaseIcon from '../assets/icon-briefcase.svg'
import iconMail from '../assets/icon-mail.svg'
import iconEye from '../assets/icon-eye.svg'
import { step1 } from '../validators.js'
import { api, setTokens } from '../lib/api.js'
import { ref } from 'vue'

const emit = defineEmits(['login'])
const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })

const loading = ref(false)
const apiError = ref('')
async function onSubmit() {
  errors.email = form.email.trim() ? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? '' : 'Format email tidak valid') : 'Email perusahaan wajib diisi'
  errors.password = form.password ? '' : 'Password wajib diisi'
  if (errors.email || errors.password) return
  loading.value = true; apiError.value = ''
  try {
    const r = await api.login(form.email, form.password)   // POST /employer/auth/login
    setTokens(r.data)
    emit('login', { ...form })
  } catch (e) {
    apiError.value = e.message
  } finally { loading.value = false }
}
</script>

<template>
  <div class="login-page">
    <aside class="login-hero">
      <span class="login-hero__ellipse login-hero__ellipse--top" aria-hidden="true"></span>
      <span class="login-hero__ellipse login-hero__ellipse--bottom" aria-hidden="true"></span>
      <div class="login-hero__content">
        <div class="login-hero__brand">
          <span class="login-hero__brand-icon"><img :src="briefcaseIcon" alt="" width="16" height="16" /></span>
          <span class="login-hero__brand-name">Perisaiku Talenta</span>
        </div>
        <div class="login-hero__texts">
          <h2 class="login-hero__headline">
            Rekrut talenta terbaik, <span class="login-hero__accent">lebih cepat</span> dari sebelumnya.
          </h2>
          <p class="login-hero__sub">
            Kelola seluruh proses rekrutmen - dari posting lowongan hingga video interview -
            dalam satu platform terintegrasi.
          </p>
        </div>
      </div>
    </aside>

    <main class="login-content">
      <div class="form-container">
        <div class="form-titles">
          <h1 class="form-title">Selamat datang kembali 👋</h1>
          <p class="form-subtitle">Belum punya akun ? <a class="form-link" href="#/register/1">Daftar di sini</a></p>
        </div>
        <form class="form-fields" @submit.prevent="onSubmit">
          <TextField v-model="form.email" name="loginEmail" type="email" label="Email perusahaan"
            placeholder="email@perusahaan.com" required :trailing-icon="iconMail" :error="errors.email" />
          <TextField v-model="form.password" name="loginPassword" type="password" label="Password"
            placeholder="Min. 8 Karakter" required :trailing-icon="iconEye" :error="errors.password" />
          <p v-if="apiError" class="login-api-error">{{ apiError }}</p>
          <button type="submit" class="submit-button" :disabled="loading">{{ loading ? 'Memproses...' : 'Masuk' }}</button>
        </form>
        <p class="login-terms">
          Dengan masuk, kamu menyetujui <a class="login-terms__link" href="#">Syarat &amp; Ketentuan</a>
          dan <a class="login-terms__link" href="#">Kebijakan Privasi</a> kami.
        </p>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.login-page {
  display: flex; align-items: stretch; min-height: 100vh;
  background: var(--color-bg-default);
}
.login-hero {
  position: relative; flex: 1; min-width: 0;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 40px; overflow: hidden;
  background-image: var(--gradient-sidebar); color: #fff;
}
.login-hero__ellipse {
  position: absolute; width: 292px; height: 292px; border-radius: 50%;
  background: rgba(255, 255, 255, 0.08); pointer-events: none;
}
.login-hero__ellipse--top { top: -125px; left: 147px; }
.login-hero__ellipse--bottom { bottom: -152px; left: -110px; }
.login-hero__content { position: relative; display: flex; flex-direction: column; gap: 185px; }
.login-hero__brand { display: flex; align-items: center; gap: 12px; }
.login-hero__brand-icon {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border-radius: 8px; background: var(--color-brand-logo);
}
.login-hero__brand-name {
  font-family: var(--font-ui); font-weight: 700; font-size: 20px; color: #fff; white-space: nowrap;
}
.login-hero__texts { display: flex; flex-direction: column; gap: 32px; }
.login-hero__headline {
  margin: 0;
  font-family: var(--font-ui); font-weight: 800;
  font-size: 56px; line-height: 1.1; color: #fff;
}
.login-hero__accent { color: #a8a4c9; }
.login-hero__sub {
  margin: 0;
  font-family: var(--font-ui); font-weight: 400;
  font-size: 18px; line-height: 1.5; color: #e5e7eb;
}
.login-content {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 80px 24px;
}
.login-api-error {
  margin: 0; font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px;
  color: var(--color-text-danger);
}
.login-terms {
  margin: 0;
  font-family: var(--font-ui); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.login-terms__link { font-weight: 700; color: var(--color-brand-primary); text-decoration: none; }
.login-terms__link:hover { text-decoration: underline; }
@media (max-width: 900px) {
  .login-hero { display: none; }
}
</style>
