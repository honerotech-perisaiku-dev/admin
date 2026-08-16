<script setup>
/**
 * CompanyProfilePage — Profil Perusahaan (Figma 376:7123 view · 361:5099 edit · 361:5490 view+foto).
 * Note for Engineer (361:5612): data default dari halaman registrasi (GET /employer/company).
 * API: PUT /employer/company/profile · POST /company/logo · GET/POST/DELETE /company/photos (+PUT order) ·
 * GET /company/documents. Batasan API: PUT profile TIDAK menerima name/address (API-GAPS #20);
 * desain galeri "3/6 foto" vs API maks 10 (API-GAPS #21).
 */
import { ref, computed, onMounted } from 'vue'
import SettingsSidebar from '../components/settings/SettingsSidebar.vue'
import TopBar from '../components/TopBar.vue'
import AppToast from '../components/settings/AppToast.vue'
import ImageCropModal from '../components/settings/ImageCropModal.vue'
import SelectField from '../components/SelectField.vue'
import { api, ref as refdata, isLoggedIn, COMPANY_SIZES } from '../lib/api.js'
import icBack from '../assets/icon-back-arrow.svg'
import icVerified from '../assets/icon-verified.svg'
import icFileDoc from '../assets/icon-file-doc.svg'
import icPlus from '../assets/icon-plus.svg'
import icClose from '../assets/icon-close.svg'
import logoDemo from '../assets/avatar-budi.png'

const MAX_FOTO = 6 // sesuai desain "3/6 foto" (API maks 10 — menunggu konfirmasi, API-GAPS #21)
const EMPTY_DESC = 'Deskripsi perusahaan belum diisi. Tambahkan deskripsi untuk memberikan informasi tentang perusahaan Anda kepada calon kandidat.' // 369:83

const view = ref('view')
const company = ref({
  name: 'PT Sentosa Jaya', verified: true, industry: 'Teknologi Informasi', city: 'Jakarta, Indonesia',
  size: '100 - 500 karyawan', address: 'Jl. Sudirman No. 123, Jakarta', website: 'www.sentosajaya.co.id',
  logo: logoDemo,
  description: 'PT Sentosa Jaya adalah perusahaan teknologi inovatif yang berkomitmen membangun solusi digital masa depan. Kami percaya bahwa kekuatan talenta terbaik adalah kunci utama dalam menghadirkan platform kelas dunia yang bermakna bagi jutaan pengguna di Indonesia.\n\nFokus kami saat ini meliputi pengembangan perangkat lunak berskala besar, integrasi kecerdasan buatan, serta peningkatan efisiensi infrastruktur cloud untuk para mitra enterprise kami.',
})
const documents = ref([{ type: 'NIB', file: 'NIB_PTSentosaJaya.pdf', date: '12 Jan 2025' }])
const photos = ref([]) // {id, url}
const form = ref({})
const industriOptions = ref([])
const cityOptions = ref([])
const cropTarget = ref(null) // {kind:'logo'|'photo', file}
const toast = ref(null)
let toastT = null
const showToast = (message, variant = 'success') => {
  toast.value = { message, variant }
  clearTimeout(toastT); toastT = setTimeout(() => { toast.value = null }, 4000)
}

const descParagraphs = computed(() => (company.value.description || '').split('\n').filter(Boolean))

onMounted(async () => {
  try {
    const [inds, cits] = await Promise.all([refdata('industries'), refdata('cities')])
    industriOptions.value = inds.map(i => ({ value: i.id, label: i.name }))
    cityOptions.value = cits.map(c => ({ value: c.id, label: c.name }))
  } catch { /* demo */ }
  if (!isLoggedIn()) return
  try {
    const r = await api.getCompany()
    const c = r?.data
    if (c) {
      company.value = {
        ...company.value,
        name: c.name, verified: c.verificationStatus === 'VERIFIED',
        industry: c.industryName || company.value.industry, industryId: c.industryId,
        city: c.cityName || company.value.city, cityId: c.cityId,
        size: (COMPANY_SIZES.find(s => s.value === c.companySize) || {}).label || company.value.size, companySize: c.companySize,
        address: c.address || company.value.address, website: c.website || company.value.website,
        logo: c.logoUrl || company.value.logo,
        description: c.description ?? company.value.description,
      }
    }
    const [docs, phts] = await Promise.all([api.listDocuments().catch(() => null), api.listPhotos().catch(() => null)])
    if (docs?.data) documents.value = docs.data.map(d => ({ type: d.docType, file: d.fileName || d.docType + '.pdf', date: fmtDate(d.uploadedAt || d.createdAt) }))
    if (phts?.data) photos.value = phts.data.map(p => ({ id: p.id, url: p.url || `/api/v1/companies/${c?.id}/photos/${p.id}` }))
  } catch { /* demo */ }
})
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

function startEdit() {
  form.value = {
    name: company.value.name, industryId: company.value.industryId || '', cityId: company.value.cityId || '',
    companySize: company.value.companySize || '', address: company.value.address,
    website: company.value.website, description: company.value.description,
  }
  view.value = 'edit'
}
async function save() {
  if (isLoggedIn()) {
    try {
      await api.updateCompanyProfile({
        description: form.value.description || undefined,
        website: form.value.website || undefined,
        industryId: form.value.industryId || undefined,
        cityId: form.value.cityId || undefined,
        companySize: form.value.companySize || undefined,
      })
    } catch (e) { showToast(e.message || 'Profil perusahaan gagal diperbaharui', 'error'); return }
  }
  company.value = {
    ...company.value,
    name: form.value.name, address: form.value.address, website: form.value.website,
    description: form.value.description, industryId: form.value.industryId, cityId: form.value.cityId,
    companySize: form.value.companySize,
    industry: labelOf(industriOptions.value, form.value.industryId) || company.value.industry,
    city: labelOf(cityOptions.value, form.value.cityId) || company.value.city,
    size: (COMPANY_SIZES.find(s => s.value === form.value.companySize) || {}).label || company.value.size,
  }
  view.value = 'view'
  showToast('Profil perusahaan berhasil diperbaharui')
}
const labelOf = (opts, v) => (opts.find(o => o.value === v) || {}).label

function pickImage(kind) {
  if (kind === 'photo' && photos.value.length >= MAX_FOTO) { showToast(`Maksimal ${MAX_FOTO} foto`, 'error'); return }
  const input = document.createElement('input')
  input.type = 'file'; input.accept = 'image/png,image/jpeg'
  input.onchange = () => {
    const f = input.files?.[0]
    if (!f) return
    if (f.size > 2 * 1024 * 1024) { showToast('Ukuran gambar maksimal 2 MB', 'error'); return }
    if (kind === 'logo') cropTarget.value = { kind, file: f }
    else addPhoto(f)
  }
  input.click()
}
async function onCropped(blob) {
  const kind = cropTarget.value?.kind
  cropTarget.value = null
  if (kind !== 'logo') return
  const local = URL.createObjectURL(blob)
  if (isLoggedIn()) {
    try {
      await api.uploadLogo(new File([blob], 'logo.jpg', { type: 'image/jpeg' }))
    } catch (e) { showToast(e.message || 'Logo gagal diperbaharui', 'error'); return }
  }
  company.value.logo = local
  showToast('Logo berhasil diperbaharui')
}
async function addPhoto(file) {
  const local = URL.createObjectURL(file)
  if (isLoggedIn()) {
    try { const r = await api.addPhoto(file); photos.value.push({ id: r?.data?.id || local, url: local }) }
    catch (e) { showToast(e.message || 'Foto gagal diunggah', 'error'); return }
  } else photos.value.push({ id: local, url: local })
  showToast('Foto kantor berhasil ditambahkan')
}
async function removePhoto(p) {
  photos.value = photos.value.filter(x => x.id !== p.id)
  if (isLoggedIn()) { try { await api.deletePhoto(p.id) } catch (e) { showToast(e.message, 'error') } }
}
/* Drag & drop urutan foto (Figma: "Gunakan fitur drag-and-drop untuk mengatur urutan") */
const dragIdx = ref(null)
function onPhotoDrop(to) {
  const from = dragIdx.value
  dragIdx.value = null
  if (from == null || from === to) return
  const arr = [...photos.value]
  const [item] = arr.splice(from, 1)
  arr.splice(to, 0, item)
  photos.value = arr
  if (isLoggedIn()) api.orderPhotos(arr.map(p => p.id)).catch(e => showToast(e.message, 'error'))
}
function removeLogo() { company.value.logo = '' ; showToast('Logo dihapus') }
const goBack = () => { location.hash = '/dashboard' }
</script>

<template>
  <div class="cpp-page">
    <SettingsSidebar active="perusahaan" />
    <div class="cpp-main">
      <TopBar />
      <div class="cpp-title-row">
        <button type="button" class="cpp-back" aria-label="Kembali" @click="goBack">
          <img :src="icBack" alt="" width="17" height="23" />
        </button>
        <div class="cpp-titles">
          <h1>Profil Perusahaan</h1>
          <p>Kelola profil, perusahaan, dan preferensi akun Anda</p>
        </div>
      </div>

      <div class="cpp-content">
        <!-- ═══ VIEW (376:7123 · 361:5490) ═══ -->
        <template v-if="view === 'view'">
          <div class="cpp-hero">
            <span class="cpp-hero__logo"><img v-if="company.logo" :src="company.logo" :alt="company.name" width="120" height="120" /></span>
            <div class="cpp-hero__info">
              <div class="cpp-hero__name">
                <h2>{{ company.name }}</h2>
                <img v-if="company.verified" :src="icVerified" alt="Terverifikasi" width="20" height="20" />
              </div>
              <div class="cpp-hero__meta">
                <span>{{ company.industry }}</span><i></i>
                <span>{{ company.city }}</span><i></i>
                <span>{{ company.size }}</span>
              </div>
              <div class="cpp-hero__meta cpp-hero__meta--sub">
                <span class="cpp-hero__addr">{{ company.address }}</span><i></i>
                <a class="cpp-hero__web" :href="'https://' + company.website.replace(/^https?:\/\//, '')" target="_blank" rel="noopener">{{ company.website }}</a>
              </div>
            </div>
            <button type="button" class="cpp-edit-btn" @click="startEdit">Edit</button>
          </div>

          <div class="cpp-view-card">
            <div class="cpp-cols">
              <div class="cpp-col-left">
                <div class="cpp-about">
                  <h3>Tentang Perusahaan</h3>
                  <div class="cpp-about__body" :class="{ 'cpp-about__body--empty': !descParagraphs.length }">
                    <p v-for="(p, i) in descParagraphs" :key="i">{{ p }}</p>
                    <p v-if="!descParagraphs.length">{{ EMPTY_DESC }}</p>
                  </div>
                </div>
                <div class="cpp-docs">
                  <h3>Dokumen yang Sudah Diupload</h3>
                  <div v-for="d in documents" :key="d.file" class="cpp-doc">
                    <span class="cpp-doc__icon"><img :src="icFileDoc" alt="" width="21" height="26" /></span>
                    <div class="cpp-doc__text">
                      <span class="cpp-doc__type">{{ d.type }}</span>
                      <span class="cpp-doc__file">{{ d.file }}</span>
                      <span class="cpp-doc__date">{{ d.date }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="cpp-col-right">
                <h3>Foto kantor</h3>
                <p v-if="!photos.length" class="cpp-photos-empty">-</p>
                <div v-else class="cpp-photos-view">
                  <img v-for="p in photos" :key="p.id" :src="p.url" alt="" />
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- ═══ EDIT (361:5099) ═══ -->
        <div v-else class="cpp-edit-card">
          <h3>Identitas Perusahaan</h3>
          <div class="cpp-logo-row">
            <span class="cpp-logo-box"><img v-if="company.logo" :src="company.logo" alt="" width="80" height="80" /></span>
            <div class="cpp-logo-actions">
              <div class="cpp-logo-btns">
                <button type="button" class="cpp-btn-ganti" @click="pickImage('logo')">Ganti Logo</button>
                <button type="button" class="cpp-btn-hapus" @click="removeLogo">Hapus</button>
              </div>
              <p class="cpp-logo-hint">Rekomendasi ukuran: 500x500 px dalam format PNG atau JPG</p>
            </div>
          </div>

          <div class="cpp-form">
            <div class="cpp-input-field">
              <label for="cpp-nama">Nama perusahaan <em>*</em></label>
              <div class="cpp-input"><input id="cpp-nama" v-model="form.name" type="text" maxlength="100" /></div>
              <span class="cpp-counter">{{ (form.name || '').length }} / 100</span>
            </div>
            <div class="cpp-row">
              <SelectField v-model="form.industryId" label="Industri" name="cpp-industri" required placeholder="Pilih industri" :options="industriOptions" class="cpp-select" />
              <SelectField v-model="form.cityId" label="Lokasi" name="cpp-lokasi" required placeholder="Pilih lokasi" :options="cityOptions" class="cpp-select" />
            </div>
            <div class="cpp-row">
              <SelectField v-model="form.companySize" label="Jumlah Karyawan" name="cpp-size" required placeholder="Pilih jumlah" :options="COMPANY_SIZES" class="cpp-select" />
              <SelectField v-model="form.cityId" label="Kota / lokasi kantor" name="cpp-kota" required placeholder="Pilih kota" :options="cityOptions" class="cpp-select" />
            </div>
            <div class="cpp-input-field">
              <label for="cpp-alamat">Alamat lengkap</label>
              <div class="cpp-input cpp-input--area"><textarea id="cpp-alamat" v-model="form.address" placeholder="Jl. Sudirman No. 123, Jakarta Pusat 10220"></textarea></div>
            </div>
            <div class="cpp-input-field cpp-input-field--half">
              <label for="cpp-web">Website perusahaan</label>
              <div class="cpp-input"><input id="cpp-web" v-model="form.website" type="url" placeholder="https://perusahaan.com" /></div>
            </div>
          </div>

          <h3>Deskripsi Perusahaan</h3>
          <div class="cpp-input-field">
            <label for="cpp-desc">Deskripsi Perusahaan <span class="cpp-optional">(opsional)</span></label>
            <div class="cpp-input cpp-input--desc"><textarea id="cpp-desc" v-model="form.description"></textarea></div>
          </div>

          <div class="cpp-foto-head">
            <h3>Foto Kantor</h3>
            <span class="cpp-foto-count">{{ photos.length }}/{{ MAX_FOTO }} foto</span>
          </div>
          <div class="cpp-foto-grid">
            <div
              v-for="(p, i) in photos" :key="p.id" class="cpp-foto-thumb" draggable="true"
              @dragstart="dragIdx = i" @dragover.prevent @drop="onPhotoDrop(i)"
            >
              <img :src="p.url" alt="" />
              <button type="button" class="cpp-foto-x" aria-label="Hapus foto" @click="removePhoto(p)">
                <img :src="icClose" alt="" width="9" height="9" />
              </button>
            </div>
            <button v-if="photos.length < MAX_FOTO" type="button" class="cpp-foto-add" @click="pickImage('photo')">
              <img :src="icPlus" alt="" width="16" height="16" />
              <span>Unggah Foto</span>
            </button>
          </div>
          <p class="cpp-foto-hint">Gunakan fitur drag-and-drop untuk mengatur urutan tampilan foto kantor utama Anda.</p>

          <div class="cpp-foot">
            <button type="button" class="cpp-btn-batal" @click="view = 'view'">Batal</button>
            <button type="button" class="cpp-btn-simpan" @click="save">Simpan Perubahan</button>
          </div>
        </div>
      </div>
    </div>

    <ImageCropModal v-if="cropTarget" :file="cropTarget.file" @confirm="onCropped" @cancel="cropTarget = null" />
    <AppToast v-if="toast" :message="toast.message" :variant="toast.variant" @close="toast = null" />
  </div>
</template>

<style scoped>
.cpp-page { display: flex; align-items: stretch; min-height: 100vh; background: var(--color-bg-surface1); }
.cpp-main { display: flex; flex-direction: column; gap: 32px; flex: 1; min-width: 0; padding-bottom: 40px; }
.cpp-title-row { display: flex; align-items: flex-start; gap: 10px; padding: 0 40px; }
.cpp-back { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; background: none; border: none; cursor: pointer; }
.cpp-back img { transform: rotate(90deg); }
.cpp-titles { display: flex; flex-direction: column; gap: 4px; }
.cpp-titles h1 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.cpp-titles p { margin: 0; font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: #64748b; }
.cpp-content { display: flex; flex-direction: column; gap: 24px; padding: 0 40px; }

/* Hero */
.cpp-hero { display: flex; align-items: center; gap: 32px; width: 100%; padding: 16px 32px; background: #fff; border-radius: 10px; }
.cpp-hero__logo {
  display: flex; align-items: center; justify-content: center; width: 120px; height: 120px; flex-shrink: 0;
  background: #fff; border-radius: 24px; overflow: hidden; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.05);
}
.cpp-hero__logo img { object-fit: cover; }
.cpp-hero__info { display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0; }
.cpp-hero__name { display: flex; align-items: center; gap: 10px; }
.cpp-hero__name h2 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: #09090b; white-space: nowrap; }
.cpp-hero__meta { display: flex; align-items: center; gap: 12px; }
.cpp-hero__meta span { font-family: var(--font-heading); font-weight: 500; font-size: 14px; line-height: 20px; color: var(--color-text-darker); white-space: nowrap; }
.cpp-hero__meta i { width: 4px; height: 4px; border-radius: 50%; background: #c5c6c9; }
.cpp-hero__addr { color: #666 !important; }
.cpp-hero__web { font-family: var(--font-heading); font-weight: 500; font-size: 14px; color: #1a66cc; text-decoration: none; white-space: nowrap; }
.cpp-edit-btn {
  padding: 12px 24px; background: #fff; border: 1.5px solid var(--color-brand-primary); border-radius: 12px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; color: var(--color-brand-primary); white-space: nowrap;
}
.cpp-edit-btn:hover { background: #ebf2ff; }

/* View card */
.cpp-view-card { width: 100%; padding: 32px 32px 80px; background: #fff; border-radius: 10px; }
.cpp-cols { display: flex; align-items: flex-start; gap: 46px; }
.cpp-col-left { display: flex; flex-direction: column; gap: 32px; width: 507px; flex-shrink: 0; }
.cpp-col-right { display: flex; flex-direction: column; gap: 24px; flex: 1; min-width: 0; }
.cpp-view-card h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: #09090b; }
.cpp-about { display: flex; flex-direction: column; gap: 24px; }
.cpp-about__body { display: flex; flex-direction: column; gap: 16px; }
.cpp-about__body p { margin: 0; font-family: var(--font-heading); font-size: 16px; line-height: 1.8; color: #71717a; }
.cpp-docs { display: flex; flex-direction: column; gap: 24px; }
.cpp-doc { display: flex; align-items: center; gap: 16px; padding: 20px; background: #fff; border: 1px solid #e5e5e5; border-radius: 12px; }
.cpp-doc__icon { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; flex-shrink: 0; background: #edf2f8; border-radius: 10px; }
.cpp-doc__text { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.cpp-doc__type { font-family: var(--font-heading); font-weight: 500; font-size: 14px; color: #09090b; }
.cpp-doc__file { font-family: var(--font-heading); font-size: 13px; color: #71717a; }
.cpp-doc__date { font-family: var(--font-heading); font-size: 12px; color: #71717a; }
.cpp-photos-empty { margin: 0; font-family: var(--font-heading); font-size: 16px; line-height: 1.8; color: #71717a; }
.cpp-photos-view { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.cpp-photos-view img { width: 100%; height: 148px; object-fit: cover; border-radius: 8px; }

/* Edit card */
.cpp-edit-card {
  display: flex; flex-direction: column; gap: 24px; width: 100%; padding: 32px;
  background: #fff; border: 1px solid #e4e4e7; border-radius: 12px;
}
.cpp-edit-card h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 16px; color: var(--color-text-body); }
.cpp-logo-row { display: flex; align-items: center; gap: 24px; }
.cpp-logo-box {
  display: flex; align-items: center; justify-content: center; width: 80px; height: 80px; flex-shrink: 0;
  background: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden;
}
.cpp-logo-box img { object-fit: cover; }
.cpp-logo-actions { display: flex; flex-direction: column; gap: 6px; }
.cpp-logo-btns { display: flex; align-items: flex-start; gap: 12px; }
.cpp-btn-ganti {
  padding: 8px 16px; background: #fff; border: 1px solid #e4e4e7; border-radius: 6px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 13px; color: #09090b; white-space: nowrap;
}
.cpp-btn-hapus { padding: 8px 16px; background: none; border: none; cursor: pointer; font-family: var(--font-heading); font-size: 13px; color: #a1a1aa; }
.cpp-logo-hint { margin: 0; font-family: var(--font-heading); font-size: 12px; color: #71717a; }
.cpp-form { display: flex; flex-direction: column; gap: 16px; width: 100%; }
.cpp-row { display: flex; align-items: flex-start; gap: 10px; width: 100%; }
.cpp-select { flex: 1; min-width: 0; }
.cpp-input-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.cpp-input-field--half { width: 512px; max-width: 100%; }
.cpp-input-field label { font-family: var(--font-heading); font-size: 12px; line-height: 16px; color: var(--color-text-darker); }
.cpp-input-field label em { font-style: normal; font-weight: 600; color: #cc0e0e; }
.cpp-optional { color: #9b9ca1; }
.cpp-input {
  display: flex; align-items: center; height: 40px; padding: 0 12px; width: 100%;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 12px;
}
.cpp-input input, .cpp-input textarea {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-heading); font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.cpp-input input::placeholder, .cpp-input textarea::placeholder { color: var(--color-text-lightest); }
.cpp-input--area { height: 96px; align-items: stretch; padding: 12px; }
.cpp-input--desc { height: 120px; align-items: stretch; padding: 12px; }
.cpp-input--desc textarea { font-family: 'Open Sans', sans-serif; line-height: 18px; }
.cpp-input textarea { resize: none; }
.cpp-counter { align-self: flex-end; font-family: 'Open Sans', sans-serif; font-size: 10px; line-height: 16px; color: var(--color-text-lighter); }

/* Foto kantor (edit) */
.cpp-foto-head { display: flex; align-items: center; justify-content: space-between; }
.cpp-foto-count { padding: 4px 10px; background: #f4f4f5; border-radius: 6px; font-family: var(--font-heading); font-weight: 700; font-size: 12px; color: #71717a; }
.cpp-foto-grid { display: flex; flex-wrap: wrap; gap: 16px; }
.cpp-foto-thumb { position: relative; width: 120px; height: 90px; border-radius: 8px; overflow: hidden; cursor: grab; }
.cpp-foto-thumb img { width: 100%; height: 100%; object-fit: cover; }
.cpp-foto-x {
  position: absolute; right: 6px; top: 6px;
  display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  background: rgba(0, 0, 0, 0.5); border: none; border-radius: 12px; cursor: pointer;
}
.cpp-foto-x img { filter: brightness(0) invert(1); width: 11px; height: 11px; }
.cpp-foto-add {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  width: 120px; height: 90px; background: #f4f4f5; border: 1.5px dashed var(--color-stroke-lighter); border-radius: 8px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 11px; color: var(--color-brand-primary);
}
.cpp-foto-hint { margin: 0; font-family: var(--font-heading); font-size: 11px; color: #71717a; }
.cpp-foot { display: flex; align-items: flex-start; justify-content: space-between; padding-top: 16px; }
.cpp-btn-batal {
  padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); border-radius: 20px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: var(--color-text-darker);
}
.cpp-btn-simpan {
  height: 48px; padding: 12px 24px; background: var(--color-brand-primary); border: none; border-radius: 40px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: #fff;
}
.cpp-btn-simpan:hover { background: #0044d2; }
</style>
