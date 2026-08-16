<script setup>
import { reactive, ref } from 'vue'
import RegisterSidebar from '../components/RegisterSidebar.vue'
import SelectField from '../components/SelectField.vue'
import PillButton from '../components/PillButton.vue'
import iconPaperclip from '../assets/icon-paperclip.svg'
import iconInfo from '../assets/icon-info.svg'
import { api } from '../lib/api.js'

const emit = defineEmits(['done', 'back'])
const ENTITY_TYPES = [
  { value: 'PT', label: 'PT (Perseroan Terbatas)' },
  { value: 'CV', label: 'CV (Persekutuan Komanditer)' },
  { value: 'FIRMA', label: 'Firma' },
  { value: 'YAYASAN', label: 'Yayasan' },
  { value: 'LAINNYA', label: 'Lainnya' },
]
const DOC_TYPES = [
  { value: 'NIB', label: 'NIB (Nomor Induk Berusaha)' },
  { value: 'SIUP', label: 'SIUP (Surat Izin Usaha Perdagangan)' },
]
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg']
const MAX_FILE_SIZE = 5 * 1024 * 1024
const registration = (() => {
  try { return JSON.parse(sessionStorage.getItem('pt_reg') || '{}') } catch { return {} }
})()

const form = reactive({ entityType: '', docType: '', file: null })
const errors = reactive({ entityType: '', docType: '', file: '' })
const fileInput = ref(null)
const dragging = ref(false)
const loading = ref(false)

function pickFile(file) {
  errors.file = ''
  if (!file) return
  if (!ACCEPTED_TYPES.includes(file.type)) {
    errors.file = 'Format file harus PDF, PNG, atau JPEG'
    return
  }
  if (file.size > MAX_FILE_SIZE) {
    errors.file = 'Ukuran file maksimal 5 MB'
    return
  }
  form.file = file
}

function onDrop(event) {
  dragging.value = false
  pickFile(event.dataTransfer.files?.[0])
}

function validate() {
  errors.entityType = form.entityType ? '' : 'Jenis entitas wajib dipilih'
  errors.docType = form.docType ? '' : 'Jenis dokumen wajib dipilih'
  errors.file = form.file ? '' : 'Dokumen wajib diunggah'
  return !Object.values(errors).some(Boolean)
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  try {
    sessionStorage.setItem('pt_entity_type', form.entityType)
    await api.uploadDocument(form.file, form.docType)
    emit('done')
  } catch (error) {
    if (error.status === 0) {
      emit('done')
      return
    }
    errors.file = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <RegisterSidebar :active-step="2" :company-name="registration.companyName" />
    <main class="content content--step-two">
      <div class="form-container form-container--compact">
        <header class="form-header">
          <div class="form-progress">
            <span class="step-chip">Langkah 2 dari 2</span>
            <div class="progress-track"><div class="progress-fill" style="--progress: 100%"></div></div>
          </div>
          <div class="form-titles">
            <h1 class="form-title">Upload dokumen legal</h1>
            <p class="form-subtitle">Satu dokumen sudah cukup - SIUP atau NIB yang masih berlaku.</p>
          </div>
        </header>

        <form class="form-fields" @submit.prevent="onSubmit">
          <SelectField
            v-model="form.entityType"
            name="entityType"
            label="Jenis Entitas"
            placeholder="Pilih jenis entitas"
            required
            :options="ENTITY_TYPES"
            :error="errors.entityType"
          />
          <SelectField
            v-model="form.docType"
            name="docType"
            label="Jenis Dokumen"
            placeholder="Pilih Jenis dokumen NIB/SIUP"
            required
            :options="DOC_TYPES"
            :error="errors.docType"
          />

          <div class="upload-field">
            <div class="upload-label-row">
              <span class="upload-label">Upload Dokumen</span><span class="upload-asterisk">*</span>
            </div>
            <button
              type="button"
              class="upload-area"
              :class="{ 'upload-area--dragging': dragging, 'upload-area--error': errors.file }"
              @click="fileInput.click()"
              @dragover.prevent="dragging = true"
              @dragleave="dragging = false"
              @drop.prevent="onDrop"
            >
              <img :src="iconPaperclip" alt="" width="32" height="32" />
              <span class="upload-title">{{ form.file ? form.file.name : 'Klik atau seret file ke sini' }}</span>
              <span class="upload-hint">PDF, PNG, atau JPEG · Maks. 5 MB</span>
            </button>
            <input
              ref="fileInput"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              hidden
              @change="pickFile($event.target.files?.[0])"
            />
            <p v-if="errors.file" class="upload-error">{{ errors.file }}</p>
          </div>

          <div class="info-card">
            <div class="info-card__icon"><img :src="iconInfo" alt="" width="18" height="18" /></div>
            <div class="info-card__text">
              <p class="info-card__title">Yang terjadi selanjutnya</p>
              <p class="info-card__body">
                Tim verifikasi Perisaiku akan meninjau dokumen Anda dalam <strong>1×24 jam</strong>.
                Setelah terverifikasi, akun Anda aktif dan Anda bisa langsung memasang lowongan.
              </p>
            </div>
          </div>

          <div class="button-row">
            <PillButton class="back-btn" variant="outline" back-arrow @click="emit('back')">Kembali</PillButton>
            <PillButton class="next-btn" variant="primary" type="submit">
              {{ loading ? 'Memproses...' : 'Kirim & Simpan' }}
            </PillButton>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.upload-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.upload-label-row { display: flex; align-items: center; }
.upload-label {
  color: #4c4f59;
  font-family: var(--font-product);
  font-size: 12px;
  line-height: 16px;
}
.upload-asterisk {
  color: #cc0e0e;
  font-family: 'Open Sans', sans-serif;
  font-size: 10px;
  font-weight: 600;
  line-height: 14px;
}
.upload-area {
  display: flex;
  width: 100%;
  height: 160px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  border: 1px dashed #c5c6c9;
  border-radius: 8px;
  background: #f9f9f9;
  color: inherit;
  cursor: pointer;
}
.upload-area--dragging { border-color: #0052ff; background: #ebf2ff; }
.upload-area--error { border-color: #f83a1e; }
.upload-title {
  color: #4c4f59;
  font-family: var(--font-product);
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
}
.upload-hint {
  color: #777980;
  font-family: var(--font-product);
  font-size: 12px;
  line-height: 16px;
}
.upload-error {
  margin: 0;
  color: #cc0e0e;
  font-family: 'Open Sans', sans-serif;
  font-size: 12px;
  line-height: 18px;
}
.info-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border-radius: 8px;
  background: #ebf2ff;
}
.info-card__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 50%;
  background: #dbeafe;
}
.info-card__text { display: flex; flex-direction: column; gap: 6px; }
.info-card__title,
.info-card__body { margin: 0; }
.info-card__title { color: #0044d2; font-size: 14px; font-weight: 700; line-height: 20px; }
.info-card__body { color: #383b46; font-size: 13px; line-height: 18px; }
</style>
