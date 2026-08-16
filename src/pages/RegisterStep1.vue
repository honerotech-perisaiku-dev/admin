<script setup>
import { computed, reactive, ref } from 'vue'
import AuthHero from '../components/AuthHero.vue'
import TextField from '../components/TextField.vue'
import { step1, step2, checkStrength, STRENGTH_META } from '../validators.js'
import { api, fieldErrors } from '../lib/api.js'
import iconPerson from '../assets/icon-person.svg'
import iconMail from '../assets/icon-mail.svg'
import iconEye from '../assets/icon-eye.svg'
import iconCheck from '../assets/icon-check-sm.svg'

const emit = defineEmits(['next'])

const form = reactive({
  companyName: '',
  picName: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  agreed: false,
})
const errors = reactive({
  companyName: '',
  picName: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  agreed: '',
})
const loading = ref(false)
const strength = computed(() => checkStrength(form.password))
const strengthMeta = computed(() => STRENGTH_META[strength.value])

function validate() {
  errors.companyName = step2.companyName(form.companyName)
  errors.picName = step1.picName(form.picName)
  errors.email = step1.email(form.email)
  errors.phone = step1.phone(form.phone)
  errors.password = step1.password(form.password)
  errors.passwordConfirm = step1.passwordConfirm(form.passwordConfirm, form.password)
  errors.agreed = form.agreed ? '' : 'Anda harus menyetujui Syarat & Ketentuan dan Kebijakan Privasi'
  return !Object.values(errors).some(Boolean)
}

function finishRegistration(phone) {
  sessionStorage.setItem('pt_reg', JSON.stringify({
    companyName: form.companyName,
    email: form.email,
    phone,
  }))
  emit('next', { ...form, phone })
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  const phone = '+62' + form.phone.replace(/[\s-]/g, '').replace(/^0/, '')
  try {
    const [emailAvailability, phoneAvailability] = await Promise.all([
      api.checkEmail(form.email),
      api.checkPhone(phone),
    ])
    if (emailAvailability?.data?.available === false) {
      errors.email = 'Email sudah terdaftar'
      return
    }
    if (phoneAvailability?.data?.available === false) {
      errors.phone = 'Nomor telepon sudah terdaftar'
      return
    }
    await api.register({
      email: form.email,
      fullName: form.picName,
      password: form.password,
      phone,
    })
    finishRegistration(phone)
  } catch (error) {
    if (error.status === 0) {
      finishRegistration(phone)
      return
    }
    const mapped = fieldErrors(error, { fullName: 'picName' })
    if (Object.keys(mapped).length) Object.assign(errors, mapped)
    else errors.email = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="account-register-page">
    <AuthHero variant="register" />
    <main class="account-register-content">
      <div class="account-register-form">
        <div class="form-titles">
          <h1 class="form-title">Buat Akun Perusahaan</h1>
          <p class="form-subtitle">Sudah punya akun? <a class="form-link" href="#/login">Masuk di sini</a></p>
        </div>

        <form class="form-fields" @submit.prevent="onSubmit">
          <div class="field-with-counter">
            <TextField
              v-model="form.companyName"
              name="companyName"
              label="Nama perusahaan"
              placeholder="PT Maju Bersama"
              required
              :max-length="100"
              :error="errors.companyName"
            />
            <span class="field-counter">{{ form.companyName.length }} / 100</span>
          </div>
          <TextField
            v-model="form.picName"
            name="picName"
            label="Nama lengkap Anda"
            placeholder="Budi Santoso"
            required
            :trailing-icon="iconPerson"
            :error="errors.picName"
          />
          <TextField
            v-model="form.email"
            name="email"
            type="email"
            label="Email akun Anda"
            placeholder="email@perusahaan.com"
            required
            :trailing-icon="iconMail"
            :error="errors.email"
          />
          <TextField
            v-model="form.phone"
            name="phone"
            type="tel"
            label="Nomor telepon"
            placeholder="812 3456 7890"
            prefix="+62"
            required
            :error="errors.phone"
          />
          <div class="password-field">
            <TextField
              v-model="form.password"
              name="password"
              type="password"
              label="Password"
              placeholder="Min. 8 Karakter"
              required
              :trailing-icon="iconEye"
              :error="errors.password"
            />
            <div class="strength" aria-label="Kekuatan password">
              <div class="strength-bar" aria-hidden="true">
                <span
                  v-for="i in 4"
                  :key="i"
                  class="strength-segment"
                  :style="strength >= i ? { background: strengthMeta.color } : {}"
                ></span>
              </div>
              <p v-if="form.password" class="strength-label">{{ strengthMeta.label }}</p>
            </div>
          </div>
          <TextField
            v-model="form.passwordConfirm"
            name="passwordConfirm"
            type="password"
            label="Konfirmasi Password"
            placeholder="Min. 8 Karakter"
            required
            :trailing-icon="iconEye"
            :error="errors.passwordConfirm"
          />

          <div class="terms-field">
            <label class="terms-row">
              <input v-model="form.agreed" type="checkbox" class="sr-only" />
              <span class="terms-checkbox" :class="{ 'terms-checkbox--checked': form.agreed }">
                <img v-if="form.agreed" :src="iconCheck" alt="" width="12" height="12" />
              </span>
              <span>
                Saya menyetujui <a href="#">Syarat &amp; Ketentuan</a> serta
                <a href="#">Kebijakan Privasi Perisaiku Talenta</a>.
              </span>
            </label>
            <p v-if="errors.agreed" class="terms-error">{{ errors.agreed }}</p>
          </div>

          <button type="submit" class="submit-button" :disabled="loading">
            {{ loading ? 'Memproses...' : 'Daftar' }}
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.account-register-page {
  --font-heading: var(--font-product);
  display: flex;
  min-height: 100vh;
  background: #fff;
}
.account-register-content {
  display: flex;
  width: 50%;
  min-width: 0;
  align-items: flex-start;
  justify-content: center;
  padding: 80px 24px;
  font-family: var(--font-product);
}
.account-register-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 520px;
  max-width: 100%;
}
.field-with-counter {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}
.field-counter {
  align-self: flex-end;
  color: #777980;
  font-family: 'Open Sans', sans-serif;
  font-size: 10px;
  font-weight: 400;
  line-height: 16px;
}
.password-field,
.strength {
  display: flex;
  flex-direction: column;
  width: 100%;
}
.password-field { gap: 10px; }
.strength { gap: 8px; }
.strength-bar { display: flex; gap: 10px; width: 100%; }
.strength-segment {
  height: 4px;
  flex: 1;
  border-radius: 2px;
  background: #f6f4f4;
}
.strength-label {
  margin: 0;
  color: #777980;
  font-family: 'Open Sans', sans-serif;
  font-size: 12px;
  line-height: 18px;
}
.terms-field { display: flex; flex-direction: column; gap: 6px; }
.terms-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: #383b46;
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.terms-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  border: 1px solid #c5c6c9;
  border-radius: 4px;
  background: #fff;
}
.terms-checkbox--checked { border-color: #0052ff; background: #0052ff; }
.terms-row a { color: #0052ff; font-weight: 700; text-decoration: none; }
.terms-error {
  margin: 0 0 0 28px;
  color: #cc0e0e;
  font-family: 'Open Sans', sans-serif;
  font-size: 12px;
  line-height: 18px;
}
@media (max-width: 900px) {
  .account-register-content { width: 100%; padding: 40px 20px; }
}
</style>
