<script setup>
/**
 * Register Step 3 — Upload Dokumen Legal (Figma node 15:237).
 * Upload: PDF/PNG/JPEG maks 5 MB. Submit → modal Success (30:174) / Failed (30:293).
 */
import { reactive, ref } from 'vue'
import RegisterSidebar from '../components/RegisterSidebar.vue'
import SelectField from '../components/SelectField.vue'
import PillButton from '../components/PillButton.vue'
import StatusCard from '../components/StatusCard.vue'
import iconPaperclip from '../assets/icon-paperclip.svg'
import iconInfo from '../assets/icon-info.svg'
import iconCheck from '../assets/icon-check-sm.svg'
import { api } from '../lib/api.js'

const emit = defineEmits(['done', 'back'])

const DOC_TYPES = [
  { value: 'nib', label: 'NIB (Nomor Induk Berusaha)' },
  { value: 'siup', label: 'SIUP (Surat Izin Usaha Perdagangan)' },
]
const ACCEPT = ['application/pdf', 'image/png', 'image/jpeg']
const MAX_SIZE = 5 * 1024 * 1024

const form = reactive({ docType: '', file: null, agreed: false })
const errors = reactive({ docType: '', file: '', agreed: '' })
const fileInput = ref(null)
const dragging = ref(false)
const result = ref('') // '' | 'success' | 'failed'

function pickFile(f) {
  errors.file = ''
  if (!f) return
  if (!ACCEPT.includes(f.type)) { errors.file = 'Format file harus PDF, PNG, atau JPEG'; return }
  if (f.size > MAX_SIZE) { errors.file = 'Ukuran file maksimal 5 MB'; return }
  form.file = f
}
function onDrop(e) {
  dragging.value = false
  pickFile(e.dataTransfer.files?.[0])
}
function validate() {
  errors.docType = form.docType ? '' : 'Jenis dokumen wajib dipilih'
  errors.file = form.file ? '' : 'Dokumen wajib diunggah'
  errors.agreed = form.agreed ? '' : 'Anda harus menyetujui pernyataan ini'
  return !errors.docType && !errors.file && !errors.agreed
}
async function onSubmit() {
  if (!validate()) return
  try {
    await api.uploadDocument(form.file, form.docType.toUpperCase())  // POST /company/documents?docType=NIB|SIUP
    result.value = 'success'
  } catch (e) {
    if (e.status === 0) { result.value = 'success'; return }         // offline/demo
    errors.file = e.message
  }
}
</script>

<template>
  <div class="register-page">
    <RegisterSidebar :active-step="3" />
    <main class="content">
      <div class="form-container form-container--narrow-gap">
        <header class="form-header">
          <div class="form-progress">
            <span class="step-chip">Langkah 3 dari 3</span>
            <div class="progress-track"><div class="progress-fill" style="--progress: 100%"></div></div>
          </div>
          <div class="form-titles">
            <h1 class="form-title form-title--inter">Upload dokumen legal</h1>
            <p class="form-subtitle form-subtitle--muted">Satu dokumen sudah cukup - SIUP atau NIB yang masih berlaku.</p>
          </div>
        </header>

        <form class="form-fields" @submit.prevent="onSubmit">
          <SelectField v-model="form.docType" name="docType" label="Jenis Dokumen"
            placeholder="Pilih Jenis dokumen NIB/SIUP" required :options="DOC_TYPES" :error="errors.docType" />

          <div class="upload-field">
            <div class="upload-label-row">
              <span class="upload-label">Upload Dokumen</span>
              <span class="upload-asterisk">*</span>
            </div>
            <div
              class="upload-area" :class="{ 'upload-area--dragging': dragging, 'upload-area--error': errors.file }"
              @click="fileInput.click()"
              @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop"
            >
              <img :src="iconPaperclip" alt="" width="32" height="32" />
              <p class="upload-title">{{ form.file ? form.file.name : 'Klik atau seret file ke sini' }}</p>
              <p class="upload-hint">PDF, PNG, atau JPEG · Maks. 5 MB</p>
              <input ref="fileInput" type="file" accept=".pdf,.png,.jpg,.jpeg" hidden
                @change="pickFile($event.target.files?.[0])" />
            </div>
            <p v-if="errors.file" class="upload-error">{{ errors.file }}</p>
          </div>

          <div class="info-card">
            <div class="info-card__icon"><img :src="iconInfo" alt="" width="18" height="18" /></div>
            <div class="info-card__text">
              <p class="info-card__title">Yang terjadi selanjutnya</p>
              <p class="info-card__body">
                Tim verifikasi Perisaku akan meninjau dokumen Anda dalam <strong>1×24 jam</strong>.
                Setelah terverifikasi, akun Anda aktif dan Anda bisa langsung memasang lowongan.
              </p>
            </div>
          </div>

          <div class="agree-field">
            <label class="checkbox-row">
              <span class="checkbox" :class="{ 'checkbox--checked': form.agreed }" role="checkbox" :aria-checked="form.agreed">
                <img v-if="form.agreed" :src="iconCheck" alt="" width="12" height="12" />
              </span>
              <input v-model="form.agreed" type="checkbox" hidden />
              <span class="checkbox-text">
                Saya menyatakan bahwa informasi dan dokumen yang diberikan adalah benar. Saya menyetujui
                <a class="checkbox-link" href="#">Syarat &amp; Ketentuan</a> serta
                <a class="checkbox-link" href="#">Kebijakan Privasi Perisaku Talenta</a>.
              </span>
            </label>
            <p v-if="errors.agreed" class="upload-error">{{ errors.agreed }}</p>
          </div>

          <div class="button-row">
            <PillButton class="back-btn" variant="outline" back-arrow @click="emit('back')">Kembali</PillButton>
            <PillButton class="next-btn" variant="primary" type="submit">Kirim &amp; Daftar Sekarang</PillButton>
          </div>
        </form>
      </div>
    </main>

    <!-- Modal hasil -->
    <div v-if="result" class="modal-overlay" @click.self="result = ''">
      <StatusCard :variant="result" @action="result === 'success' ? emit('done') : (result = '')" />
    </div>
  </div>
</template>

<style scoped>
@import './register-shared.css';
.form-container--narrow-gap { gap: 24px; }
.form-title--inter { font-family: var(--font-ui); }
.form-subtitle--muted { color: #6b7280; }

.upload-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.upload-label-row { display: flex; align-items: center; gap: 4px; }
.upload-label {
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-default);
}
.upload-asterisk {
  font-family: 'Open Sans', sans-serif; font-weight: 600;
  font-size: 10px; line-height: 14px; color: var(--color-text-danger);
}
.upload-area {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  height: 160px; width: 100%; padding: 16px;
  background: #f9fafb; border: 1px dashed #d1d5db; border-radius: 8px; cursor: pointer;
}
.upload-area--dragging { border-color: var(--color-brand-primary); background: var(--color-brand-primary-subtle); }
.upload-area--error { border-color: var(--color-feedback-danger); }
.upload-title {
  margin: 0;
  font-family: var(--font-ui); font-weight: 700;
  font-size: 14px; line-height: 20px; color: #111827;
}
.upload-hint {
  margin: 0; text-align: center;
  font-family: var(--font-ui); font-weight: 400;
  font-size: 12px; line-height: 16px; color: #6b7280;
}
.upload-error {
  margin: 0;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 12px; line-height: 18px; color: var(--color-text-danger);
}

.info-card {
  display: flex; gap: 12px; align-items: flex-start;
  width: 100%; padding: 16px;
  background: var(--color-brand-primary-subtle); border-radius: 8px;
}
.info-card__icon {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 32px; height: 32px; border-radius: 16px; background: #dbeafe;
}
.info-card__text { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.info-card__title {
  margin: 0;
  font-family: var(--font-ui); font-weight: 700;
  font-size: 14px; line-height: 20px; color: #0044d2;
}
.info-card__body {
  margin: 0;
  font-family: var(--font-ui); font-weight: 400;
  font-size: 13px; line-height: 18px; color: var(--color-text-body);
}

.agree-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.checkbox-row { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; }
.checkbox {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 16px; height: 16px; margin-top: 1px;
  background: #fff; border: 1px solid #d1d5db; border-radius: 4px;
}
.checkbox--checked { background: var(--color-brand-primary); border-color: var(--color-brand-primary); }
.checkbox-text {
  font-family: var(--font-ui); font-weight: 400;
  font-size: 12px; line-height: 16px; color: #111827;
}
.checkbox-link { font-weight: 600; color: #1d4ed8; text-decoration: none; }
.checkbox-link:hover { text-decoration: underline; }

.modal-overlay {
  position: fixed; inset: 0; z-index: 50;
  display: flex; align-items: center; justify-content: center;
  background: rgba(17, 24, 39, 0.5); padding: 24px;
}
</style>
