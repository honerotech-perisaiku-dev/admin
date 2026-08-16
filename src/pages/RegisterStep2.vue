<script setup>
/**
 * Register Step 2 — Data Perusahaan (Figma node 15:105).
 * Validasi & pesan error: tabel "Step 2 behavior" (117:2492).
 */
import { reactive } from 'vue'
import RegisterSidebar from '../components/RegisterSidebar.vue'
import TextField from '../components/TextField.vue'
import SelectField from '../components/SelectField.vue'
import TextareaField from '../components/TextareaField.vue'
import PillButton from '../components/PillButton.vue'
import { step2 } from '../validators.js'
import { api, ref as refdata, COMPANY_SIZES, fieldErrors } from '../lib/api.js'
import { ref, onMounted } from 'vue'

const emit = defineEmits(['next', 'back'])

// Referensi dari API (fallback statis bila offline)
const INDUSTRIES = ref(['Teknologi Informasi', 'Keuangan & Perbankan', 'Manufaktur', 'Lainnya'])
const SIZES = COMPANY_SIZES.map(x => ({ value: x.value, label: x.label }))
const CITIES = ref(['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Medan'])
onMounted(async () => {
  try {
    const [inds, cits] = await Promise.all([refdata('industries'), refdata('cities')])
    if (inds.length) INDUSTRIES.value = inds.map(i => ({ value: i.id, label: i.name }))
    if (cits.length) CITIES.value = cits.map(c => ({ value: c.id, label: c.name }))
  } catch { /* offline → fallback */ }
})

const form = reactive({ companyName: '', description: '', industry: '', companySize: '', city: '', address: '', website: '' })
const errors = reactive({ companyName: '', description: '', industry: '', companySize: '', city: '', website: '' })

function validate() {
  errors.companyName = step2.companyName(form.companyName)
  errors.description = step2.description(form.description)
  errors.industry = step2.industry(form.industry)
  errors.companySize = step2.companySize(form.companySize)
  errors.city = step2.city(form.city)
  errors.website = step2.website(form.website)
  return !Object.values(errors).some(Boolean)
}
const loading = ref(false)
async function onSubmit() {
  if (!validate()) return
  loading.value = true
  try {
    const reg = JSON.parse(sessionStorage.getItem('pt_reg') || '{}')
    await api.registerCompany({                      // POST /employer/company
      name: form.companyName,
      description: form.description || undefined,
      industryId: form.industry,
      cityId: form.city,
      companySize: form.companySize,
      address: form.address || '-',
      website: form.website || undefined,
      picEmail: reg.email || 'pic@perusahaan.com',
      picPhone: reg.phone || '+620000000000',
    })
    emit('next', { ...form })
  } catch (e) {
    if (e.status === 0) { emit('next', { ...form }); return }    // offline/demo
    const fe = fieldErrors(e, { name: 'companyName', industryId: 'industry', cityId: 'city', companySize: 'companySize', website: 'website' })
    if (Object.keys(fe).length) Object.assign(errors, fe)
    else errors.companyName = e.message
  } finally { loading.value = false }
}
</script>

<template>
  <div class="register-page">
    <RegisterSidebar :active-step="2" />
    <main class="content">
      <div class="form-container">
        <header class="form-header">
          <div class="form-progress">
            <span class="step-chip">Langkah 2 dari 3</span>
            <div class="progress-track"><div class="progress-fill" style="--progress: 66.6%"></div></div>
          </div>
          <div class="form-titles">
            <h1 class="form-title">Data perusahaan</h1>
            <p class="form-subtitle">Informasi ini akan ditampilkan di Company Profile publik.</p>
          </div>
        </header>

        <form class="form-fields" @submit.prevent="onSubmit">
          <div class="field-with-counter">
            <TextField v-model="form.companyName" name="companyName" label="Nama perusahaan"
              placeholder="PT Maju Bersama" required :error="errors.companyName" />
            <span class="field-counter">{{ form.companyName.length }} / 100</span>
          </div>
          <TextareaField v-model="form.description" name="description" label="Deskripsi Perusahaan"
            optional-hint="(opsional)" :height="120" :max-length="100"
            placeholder="Ceritakan tentang perusahaan Anda, produk atau layanan yang ditawarkan..."
            :error="errors.description" />
          <div class="field-row">
            <SelectField v-model="form.industry" name="industry" label="Industri" placeholder="Pilih industri"
              required :options="INDUSTRIES.value || INDUSTRIES" :error="errors.industry" />
            <SelectField v-model="form.companySize" name="companySize" label="Ukuran perusahaan" placeholder="Pilih ukuran"
              required :options="SIZES" :error="errors.companySize" />
          </div>
          <SelectField v-model="form.city" name="city" label="Kota / lokasi kantor" placeholder="Pilih kota"
            required :options="CITIES.value || CITIES" :error="errors.city" />
          <TextareaField v-model="form.address" name="address" label="Alamat lengkap" :height="96"
            placeholder="Jl. Sudirman No. 123, Jakarta Pusat 10220" />
          <TextField v-model="form.website" name="website" type="url" label="Website perusahaan"
            placeholder="https://perusahaan.com" :error="errors.website" />

          <div class="button-row">
            <PillButton class="back-btn" variant="outline" back-arrow @click="emit('back')">Kembali</PillButton>
            <PillButton class="next-btn" variant="primary" type="submit">Lanjut ke Dokumen Legal</PillButton>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.field-with-counter { display: flex; flex-direction: column; gap: 4px; width: 100%; }
.field-counter {
  align-self: flex-end;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 10px; line-height: 16px; color: var(--color-text-lighter);
}
.field-row { display: flex; gap: 16px; width: 100%; }
.field-row > * { flex: 1; min-width: 0; }
</style>
