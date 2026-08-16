<script setup>
import { onMounted, reactive, ref } from 'vue'
import RegisterSidebar from '../components/RegisterSidebar.vue'
import TextField from '../components/TextField.vue'
import SelectField from '../components/SelectField.vue'
import TextareaField from '../components/TextareaField.vue'
import PillButton from '../components/PillButton.vue'
import { step2 } from '../validators.js'
import { api, ref as referenceData, COMPANY_SIZES, fieldErrors } from '../lib/api.js'

const emit = defineEmits(['next', 'back'])
const INDUSTRIES = ref(['Teknologi Informasi', 'Keuangan & Perbankan', 'Manufaktur', 'Lainnya'])
const CITIES = ref(['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Medan'])
const SIZES = COMPANY_SIZES.map(item => ({ value: item.value, label: item.label }))
const registration = (() => {
  try { return JSON.parse(sessionStorage.getItem('pt_reg') || '{}') } catch { return {} }
})()

const form = reactive({
  description: '',
  industry: '',
  companySize: '',
  city: '',
  address: '',
  website: '',
})
const errors = reactive({ description: '', industry: '', companySize: '', city: '', website: '' })
const loading = ref(false)

onMounted(async () => {
  try {
    const [industries, cities] = await Promise.all([
      referenceData('industries'),
      referenceData('cities'),
    ])
    if (industries.length) INDUSTRIES.value = industries.map(item => ({ value: item.id, label: item.name }))
    if (cities.length) CITIES.value = cities.map(item => ({ value: item.id, label: item.name }))
  } catch {
    // Fallback statis menjaga form tetap dapat dipreview saat API referensi tidak tersedia.
  }
})

function validate() {
  errors.description = step2.description(form.description)
  errors.industry = step2.industry(form.industry)
  errors.companySize = step2.companySize(form.companySize)
  errors.city = step2.city(form.city)
  errors.website = step2.website(form.website)
  return !Object.values(errors).some(Boolean)
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  try {
    await api.registerCompany({
      name: registration.companyName || 'PT Maju Bersama',
      description: form.description || undefined,
      industryId: form.industry,
      cityId: form.city,
      companySize: form.companySize,
      address: form.address || '-',
      website: form.website || undefined,
      picEmail: registration.email || 'pic@perusahaan.com',
      picPhone: registration.phone || '+620000000000',
    })
    sessionStorage.setItem('pt_onboarding_company', JSON.stringify(form))
    emit('next', { ...form })
  } catch (error) {
    if (error.status === 0) {
      emit('next', { ...form })
      return
    }
    const mapped = fieldErrors(error, {
      industryId: 'industry',
      cityId: 'city',
      companySize: 'companySize',
      website: 'website',
    })
    if (Object.keys(mapped).length) Object.assign(errors, mapped)
    else errors.description = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <RegisterSidebar :active-step="1" :company-name="registration.companyName" />
    <main class="content">
      <div class="form-container">
        <header class="form-header">
          <div class="form-progress">
            <span class="step-chip">Langkah 1 dari 2</span>
            <div class="progress-track"><div class="progress-fill" style="--progress: 20%"></div></div>
          </div>
          <div class="form-titles">
            <h1 class="form-title">Data perusahaan</h1>
            <p class="form-subtitle">Informasi ini akan ditampilkan di Company Profile publik.</p>
          </div>
        </header>

        <form class="form-fields" @submit.prevent="onSubmit">
          <TextareaField
            v-model="form.description"
            name="description"
            label="Deskripsi Perusahaan"
            required
            :height="120"
            :max-length="100"
            placeholder="Ceritakan tentang perusahaan Anda, produk atau layanan yang ditawarkan..."
            :error="errors.description"
          />
          <div class="field-row">
            <SelectField
              v-model="form.industry"
              name="industry"
              label="Industri"
              placeholder="Pilih industri"
              required
              :options="INDUSTRIES"
              :error="errors.industry"
            />
            <SelectField
              v-model="form.companySize"
              name="companySize"
              label="Ukuran perusahaan"
              placeholder="Pilih ukuran"
              required
              :options="SIZES"
              :error="errors.companySize"
            />
          </div>
          <SelectField
            v-model="form.city"
            name="city"
            label="Kota / lokasi kantor"
            placeholder="Pilih kota"
            required
            :options="CITIES"
            :error="errors.city"
          />
          <TextareaField
            v-model="form.address"
            name="address"
            label="Alamat lengkap"
            :height="96"
            placeholder="Jl. Sudirman No. 123, Jakarta Pusat 10220"
          />
          <TextField
            v-model="form.website"
            name="website"
            type="url"
            label="Website perusahaan"
            placeholder="https://perusahaan.com"
            :error="errors.website"
          />

          <div class="button-row">
            <PillButton class="back-btn" variant="outline" back-arrow @click="emit('back')">Kembali</PillButton>
            <PillButton class="next-btn" variant="primary" type="submit">
              {{ loading ? 'Memproses...' : 'Lanjut ke Data Perusahaan' }}
            </PillButton>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.field-row { display: flex; gap: 16px; width: 100%; }
.field-row > * { flex: 1; min-width: 0; }
</style>
