<script setup>
/**
 * AccountProfilePage — Profil Saya (Figma 361:3839 view · 361:3922 edit).
 * Note for Engineer (361:5658): data default diambil dari halaman registrasi (GET /users/me).
 * Avatar: POST /users/me/avatar (PNG/JPEG ≤2MB, auto 512×512) via modal Atur Gambar.
 * Catatan: API belum punya PUT /users/me utk nama/telepon (lihat API-GAPS #19).
 */
import { ref, onMounted } from 'vue'
import SettingsSidebar from '../components/settings/SettingsSidebar.vue'
import TopBar from '../components/TopBar.vue'
import AppToast from '../components/settings/AppToast.vue'
import ImageCropModal from '../components/settings/ImageCropModal.vue'
import { api, isLoggedIn } from '../lib/api.js'
import icBack from '../assets/icon-back-arrow.svg'
import avatarBudi from '../assets/avatar-budi.png'

const view = ref('view') // view | edit
const user = ref({ name: 'Budi Santoso', email: 'budi.santoso@gmail.com', phone: '+62 812 3456 7890', role: 'Owner', title: 'Manajer HR', avatar: avatarBudi })
const form = ref({ name: '', phone: '' })
const cropFile = ref(null)
const toast = ref(null) // {message, variant}
let toastT = null
const showToast = (message, variant = 'success') => {
  toast.value = { message, variant }
  clearTimeout(toastT); toastT = setTimeout(() => { toast.value = null }, 4000)
}

onMounted(async () => {
  if (!isLoggedIn()) return
  try {
    const r = await api.me()
    const u = r?.data || {}
    user.value = {
      name: u.fullName || user.value.name,
      email: u.email || user.value.email,
      phone: u.phone || user.value.phone,
      role: (u.roles || [])[0] || user.value.role,
      title: u.title || user.value.title,
      avatar: u.avatarUrl || user.value.avatar,
    }
  } catch { /* demo */ }
})

function startEdit() {
  form.value = { name: user.value.name, phone: user.value.phone.replace(/^\+62\s?/, '') }
  view.value = 'edit'
}
async function save() {
  user.value.name = form.value.name
  user.value.phone = '+62 ' + form.value.phone
  view.value = 'view'
  // BE belum sediakan PUT /users/me — perubahan nama/telepon baru tersimpan lokal (API-GAPS #19)
  showToast('Profil berhasil diperbaharui')
}

function pickAvatar() {
  const input = document.createElement('input')
  input.type = 'file'; input.accept = 'image/png,image/jpeg'
  input.onchange = () => {
    const f = input.files?.[0]
    if (!f) return
    if (f.size > 2 * 1024 * 1024) { showToast('Ukuran foto maksimal 2 MB', 'error'); return }
    cropFile.value = f
  }
  input.click()
}
async function onCropped(blob) {
  cropFile.value = null
  const local = URL.createObjectURL(blob)
  if (isLoggedIn()) {
    try {
      const fd = new FormData()
      fd.append('file', new File([blob], 'avatar.jpg', { type: 'image/jpeg' }))
      await fetchAvatarUpload(fd)
      showToast('Foto profil berhasil diperbaharui')
    } catch (e) { showToast(e.message || 'Foto profil gagal diperbaharui', 'error'); return }
  } else showToast('Foto profil berhasil diperbaharui')
  user.value.avatar = local
}
async function fetchAvatarUpload(fd) {
  // POST /users/me/avatar (multipart) — di luar helper request() karena field form "file"
  const tokens = JSON.parse(localStorage.getItem('pt_tokens') || 'null')
  const res = await fetch('/api/v1/users/me/avatar', {
    method: 'POST', headers: tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : {}, body: fd,
  })
  if (!res.ok) throw new Error('Upload gagal (' + res.status + ')')
}
function removeAvatar() { user.value.avatar = avatarBudi; showToast('Foto profil dihapus') }
const goBack = () => { location.hash = '/dashboard' }
</script>

<template>
  <div class="ap-page">
    <SettingsSidebar active="akun" />
    <div class="ap-main">
      <TopBar />
      <div class="ap-title-row">
        <button type="button" class="ap-back" aria-label="Kembali" @click="goBack">
          <img :src="icBack" alt="" width="17" height="23" />
        </button>
        <div class="ap-titles">
          <h1>Profil Saya</h1>
          <p>Kelola profil, perusahaan, dan preferensi akun Anda</p>
        </div>
      </div>

      <div class="ap-content">
        <!-- VIEW (361:3839) -->
        <template v-if="view === 'view'">
          <div class="ap-hero">
            <img class="ap-hero__avatar" :src="user.avatar" :alt="user.name" width="80" height="80" />
            <div class="ap-hero__text">
              <h2>{{ user.name }}</h2>
              <p>{{ user.title }}</p>
            </div>
            <button type="button" class="ap-edit-btn" @click="startEdit">Edit</button>
          </div>
          <div class="ap-card">
            <h3>Informasi Akun</h3>
            <div class="ap-field"><span class="ap-field__label">Nama Lengkap</span><span class="ap-field__value">{{ user.name }}</span></div>
            <div class="ap-field"><span class="ap-field__label">Email</span><span class="ap-field__value">{{ user.email }}</span></div>
            <div class="ap-field"><span class="ap-field__label">Nomor Telepon</span><span class="ap-field__value">{{ user.phone }}</span></div>
            <div class="ap-field"><span class="ap-field__label">Role</span><span class="ap-field__value">{{ user.role }}</span></div>
          </div>
        </template>

        <!-- EDIT (361:3922) -->
        <div v-else class="ap-card">
          <h3>Informasi Akun</h3>
          <div class="ap-avatar-row">
            <span class="ap-avatar-box"><img :src="user.avatar" :alt="user.name" width="80" height="80" /></span>
            <div class="ap-avatar-actions">
              <div class="ap-avatar-btns">
                <button type="button" class="ap-btn-ganti" @click="pickAvatar">Ganti Foto</button>
                <button type="button" class="ap-btn-hapus" @click="removeAvatar">Hapus</button>
              </div>
              <p class="ap-avatar-hint">Rekomendasi ukuran: 500x500 px dalam format PNG atau JPG</p>
            </div>
          </div>
          <div class="ap-input-field">
            <label for="ap-nama">Nama Lengkap</label>
            <div class="ap-input"><input id="ap-nama" v-model="form.name" type="text" /></div>
          </div>
          <div class="ap-input-field">
            <label for="ap-email">Email</label>
            <div class="ap-input"><input id="ap-email" :value="user.email" type="email" readonly /></div>
          </div>
          <div class="ap-input-field">
            <label for="ap-phone">Nomor Telepon</label>
            <div class="ap-input"><span class="ap-input__prefix">+62</span><input id="ap-phone" v-model="form.phone" type="tel" /></div>
          </div>
          <div class="ap-input-field">
            <label for="ap-role">Role</label>
            <div class="ap-input ap-input--disabled"><input id="ap-role" :value="user.role" type="text" disabled /></div>
          </div>
          <div class="ap-foot">
            <button type="button" class="ap-btn-batal" @click="view = 'view'">Batal</button>
            <button type="button" class="ap-btn-simpan" @click="save">Simpan Perubahan</button>
          </div>
        </div>
      </div>
    </div>

    <ImageCropModal v-if="cropFile" :file="cropFile" @confirm="onCropped" @cancel="cropFile = null" />
    <AppToast v-if="toast" :message="toast.message" :variant="toast.variant" @close="toast = null" />
  </div>
</template>

<style scoped>
.ap-page { display: flex; align-items: stretch; min-height: 100vh; background: var(--color-bg-surface1); }
.ap-main { display: flex; flex-direction: column; gap: 32px; flex: 1; min-width: 0; padding-bottom: 40px; }
.ap-title-row { display: flex; align-items: flex-start; gap: 10px; padding: 0 40px; }
.ap-back { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; background: none; border: none; cursor: pointer; }
.ap-back img { transform: rotate(90deg); }
.ap-titles { display: flex; flex-direction: column; gap: 4px; }
.ap-titles h1 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 28px; line-height: 32px; color: var(--color-text-body); }
.ap-titles p { margin: 0; font-family: var(--font-heading); font-size: 14px; line-height: 20px; color: #64748b; }
.ap-content { display: flex; flex-direction: column; gap: 24px; padding: 0 40px; }

/* Hero (view) */
.ap-hero {
  display: flex; align-items: center; gap: 24px; width: 100%; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.04));
}
.ap-hero__avatar { border-radius: 40px; object-fit: cover; flex-shrink: 0; }
.ap-hero__text { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 0; }
.ap-hero__text h2 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: var(--color-text-body); }
.ap-hero__text p { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 14px; line-height: 20px; color: #606268; }
.ap-edit-btn {
  padding: 12px 24px; background: #fff; border: 1.5px solid var(--color-brand-primary); border-radius: 12px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; color: var(--color-brand-primary); white-space: nowrap;
}
.ap-edit-btn:hover { background: #ebf2ff; }

/* Kartu informasi */
.ap-card {
  display: flex; flex-direction: column; gap: 28px; width: 100%; max-width: 1100px; padding: 40px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 20px;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.06));
}
.ap-card h3 { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 21px; line-height: 26px; color: var(--color-text-body); }
.ap-field { display: flex; flex-direction: column; gap: 4px; }
.ap-field__label { font-family: var(--font-heading); font-weight: 600; font-size: 12px; line-height: 20px; color: #6b7280; }
.ap-field__value { padding: 4px 0; font-family: var(--font-heading); font-size: 14px; color: var(--color-text-body); }

/* Edit avatar */
.ap-avatar-row { display: flex; align-items: center; gap: 24px; }
.ap-avatar-box {
  display: flex; align-items: center; justify-content: center; width: 80px; height: 80px; flex-shrink: 0;
  background: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden;
}
.ap-avatar-box img { object-fit: cover; }
.ap-avatar-actions { display: flex; flex-direction: column; gap: 6px; }
.ap-avatar-btns { display: flex; align-items: flex-start; gap: 12px; }
.ap-btn-ganti {
  padding: 8px 16px; background: #fff; border: 1px solid #e4e4e7; border-radius: 6px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 13px; color: #09090b; white-space: nowrap;
}
.ap-btn-hapus { padding: 8px 16px; background: none; border: none; border-radius: 6px; cursor: pointer; font-family: var(--font-heading); font-size: 13px; color: #a1a1aa; }
.ap-avatar-hint { margin: 0; font-family: var(--font-heading); font-size: 12px; color: #71717a; }

/* Edit fields */
.ap-input-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.ap-input-field label { font-family: var(--font-heading); font-size: 12px; line-height: 16px; color: var(--color-text-darker); }
.ap-input {
  display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px; width: 100%;
  background: #fff; border: 1px solid var(--color-stroke-default); border-radius: 12px;
}
.ap-input input {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-heading); font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.ap-input__prefix { font-family: var(--font-heading); font-size: 12px; line-height: 20px; color: #9ca3af; }
.ap-input--disabled { background: var(--color-bg-disabled, #f6f4f4); }
.ap-input--disabled input { color: #c5c6c9; }
.ap-foot { display: flex; align-items: flex-start; justify-content: space-between; padding-top: 16px; }
.ap-btn-batal {
  padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); border-radius: 20px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: var(--color-text-darker);
}
.ap-btn-simpan {
  height: 48px; padding: 12px 24px; background: var(--color-brand-primary); border: none; border-radius: 40px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700; font-size: 16px; line-height: 24px; color: #fff;
}
.ap-btn-simpan:hover { background: #0044d2; }
</style>
