<script setup>
import { reactive, ref } from 'vue'
import AuthHero from '../components/AuthHero.vue'
import TextField from '../components/TextField.vue'
import iconMail from '../assets/icon-mail.svg'
import iconEye from '../assets/icon-eye.svg'
import { api, setTokens } from '../lib/api.js'

const emit = defineEmits(['login'])
const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const loading = ref(false)
const apiError = ref('')

async function destinationAfterLogin() {
  try {
    const response = await api.getCompany()
    const company = response?.data || null
    if (!company?.id) return '/onboarding/1'
    const status = company.verificationStatus || company.status || 'PENDING'
    if (status === 'VERIFIED' || status === 'APPROVED') return '/dashboard'
    if (status === 'REJECTED' || status === 'REVISION') return '/onboarding/rejected'
    return '/onboarding/status'
  } catch (error) {
    if (error.status === 404) return '/onboarding/1'
    return '/dashboard'
  }
}

async function onSubmit() {
  errors.email = form.email.trim()
    ? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? '' : 'Format email tidak valid')
    : 'Email perusahaan wajib diisi'
  errors.password = form.password ? '' : 'Password wajib diisi'
  if (errors.email || errors.password) return

  loading.value = true
  apiError.value = ''
  try {
    const response = await api.login(form.email, form.password)
    setTokens(response.data)
    emit('login', await destinationAfterLogin())
  } catch (error) {
    apiError.value = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <AuthHero variant="login" />
    <main class="login-content">
      <div class="login-form">
        <div class="form-titles">
          <h1 class="form-title">Selamat datang kembali 👋</h1>
          <p class="form-subtitle">Belum punya akun ? <a class="form-link" href="#/register/1">Daftar disini</a></p>
        </div>

        <form class="form-fields" @submit.prevent="onSubmit">
          <TextField
            v-model="form.email"
            name="loginEmail"
            type="email"
            label="Email perusahaan"
            placeholder="email@perusahaan.com"
            required
            :trailing-icon="iconMail"
            :error="errors.email"
          />
          <TextField
            v-model="form.password"
            name="loginPassword"
            type="password"
            label="Password"
            placeholder="Min. 8 Karakter"
            required
            :trailing-icon="iconEye"
            :error="errors.password"
          />
          <p v-if="apiError" class="login-api-error">{{ apiError }}</p>
          <button type="submit" class="submit-button" :disabled="loading">
            {{ loading ? 'Memproses...' : 'Masuk' }}
          </button>
        </form>

        <p class="login-terms">
          Dengan masuk, kamu menyetujui <a href="#">Syarat &amp; Ketentuan</a>
          dan <a href="#">Kebijakan Privasi</a> kami.
        </p>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.login-page {
  display: flex;
  min-height: 100vh;
  background: #fff;
}
.login-content {
  display: flex;
  width: 50%;
  min-width: 0;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  font-family: var(--font-product);
}
.login-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 520px;
  max-width: 100%;
}
.login-api-error {
  margin: 0;
  color: #cc0e0e;
  font-family: 'Open Sans', sans-serif;
  font-size: 12px;
  line-height: 18px;
}
.login-terms {
  margin: 0;
  color: #4c4f59;
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}
.login-terms a { color: #0052ff; font-weight: 700; text-decoration: none; }
@media (max-width: 900px) {
  .login-content { width: 100%; min-height: 100vh; padding: 40px 20px; }
}
</style>
