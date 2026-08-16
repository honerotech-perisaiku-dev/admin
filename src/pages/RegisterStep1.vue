<script setup>
/**
 * Register Step 1 — Akun & Keamanan (Figma node 12:5).
 * Validasi & pesan error: tabel "Step 1 behavior" (117:1237).
 * Strength meter: "Note for Engineer" (117:373) + "Pasword indicator" (16:483).
 */
import { reactive, computed } from 'vue'
import RegisterSidebar from '../components/RegisterSidebar.vue'
import TextField from '../components/TextField.vue'
import { step1, checkStrength, STRENGTH_META } from '../validators.js'
import { api, setTokens, fieldErrors } from '../lib/api.js'
import { ref } from 'vue'
import iconPerson from '../assets/icon-person.svg'
import iconMail from '../assets/icon-mail.svg'
import iconEye from '../assets/icon-eye.svg'

const emit = defineEmits(['next'])

const form = reactive({ picName: '', email: '', password: '', passwordConfirm: '', phone: '' })
const errors = reactive({ picName: '', email: '', password: '', passwordConfirm: '', phone: '' })

const strength = computed(() => checkStrength(form.password))
const strengthMeta = computed(() => STRENGTH_META[strength.value])

function validate() {
  errors.picName = step1.picName(form.picName)
  errors.email = step1.email(form.email)
  errors.password = step1.password(form.password)
  errors.passwordConfirm = step1.passwordConfirm(form.passwordConfirm, form.password)
  errors.phone = step1.phone(form.phone)
  return !Object.values(errors).some(Boolean)
}
const loading = ref(false)
async function onSubmit() {
  if (!validate()) return
  loading.value = true
  const phone = '+62' + form.phone.replace(/[\s-]/g, '').replace(/^0/, '')
  try {
    // validasi inline ketersediaan (per dokumentasi API)
    const [em, ph] = await Promise.all([api.checkEmail(form.email), api.checkPhone(phone)])
    if (em?.data?.available === false) { errors.email = 'Email sudah terdaftar'; return }
    if (ph?.data?.available === false) { errors.phone = 'Nomor telepon sudah terdaftar'; return }
    const r = await api.register({ email: form.email, fullName: form.picName, password: form.password, phone })
    setTokens(r.data)
    sessionStorage.setItem('pt_reg', JSON.stringify({ email: form.email, phone }))
    emit('next', { ...form })
  } catch (e) {
    if (e.status === 0) { emit('next', { ...form }); return }   // offline/demo
    const fe = fieldErrors(e, { fullName: 'picName' })           // validasi BE → field form
    if (Object.keys(fe).length) Object.assign(errors, fe)
    else errors.email = e.message
  } finally { loading.value = false }
}
</script>

<template>
  <div class="register-page">
    <RegisterSidebar :active-step="1" />
    <main class="content">
      <div class="form-container">
        <header class="form-header">
          <div class="form-progress">
            <span class="step-chip">Langkah 1 dari 3</span>
            <div class="progress-track"><div class="progress-fill" style="--progress: 33.3%"></div></div>
          </div>
          <div class="form-titles">
            <h1 class="form-title">Buat akun employer</h1>
            <p class="form-subtitle">Sudah punya akun? <a class="form-link" href="#/login">Masuk di sini</a></p>
          </div>
        </header>

        <form class="form-fields" @submit.prevent="onSubmit">
          <TextField v-model="form.picName" name="picName" label="Nama lengkap PIC" placeholder="Nama PIC"
            required :trailing-icon="iconPerson" :error="errors.picName" />
          <TextField v-model="form.email" name="email" type="email" label="Email perusahaan"
            placeholder="email@perusahaan.com" required :trailing-icon="iconMail" :error="errors.email" />
          <div class="form-group">
            <TextField v-model="form.password" name="password" type="password" label="Password"
              placeholder="Min. 8 Karakter" required :trailing-icon="iconEye" :error="errors.password" />
            <div class="strength">
              <div class="strength-bar" aria-hidden="true">
                <span v-for="i in 4" :key="i" class="strength-segment"
                  :style="strength >= i ? { background: strengthMeta.color } : {}"></span>
              </div>
              <p v-if="form.password" class="strength-label">{{ strengthMeta.label }}</p>
            </div>
          </div>
          <TextField v-model="form.passwordConfirm" name="passwordConfirm" type="password" label="Konfirmasi Password"
            placeholder="Min. 8 Karakter" required :trailing-icon="iconEye" :error="errors.passwordConfirm" />
          <TextField v-model="form.phone" name="phone" type="tel" label="Nomor telepon"
            placeholder="812 3456 7890" prefix="+62" required :error="errors.phone" />
          <button type="submit" class="submit-button" :disabled="loading">{{ loading ? 'Memproses...' : 'Lanjut ke Data Perusahaan' }}</button>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.form-group { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.strength { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.strength-bar { display: flex; gap: 10px; width: 100%; }
.strength-segment {
  height: 4px; border-radius: 2px; flex: 1;
  background: var(--color-bg-surface2);
  transition: background-color 0.2s ease;
}
.strength-label {
  margin: 0;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 12px; line-height: 18px; color: var(--color-text-lighter);
}
</style>
