<script setup>
/**
 * TopBar — header dashboard (bell + user dari GET /users/me + menu Keluar).
 * Dipakai di semua halaman ber-sidebar. Fallback "Budi Santoso" saat demo/offline.
 */
import { ref, onMounted } from 'vue'
import { api, isLoggedIn, clearTokens } from '../lib/api.js'
import bell from '../assets/icon-bell.svg'
import icSettings from '../assets/icon-settings.svg'
import icLogout from '../assets/icon-logout.svg'
import avatarBudi from '../assets/avatar-budi.png'

const user = ref({ name: 'Budi Santoso', role: 'Owner', email: 'budi.santoso@gmail.com', title: 'Manajer HR', avatar: avatarBudi })
const showMenu = ref(false)

onMounted(async () => {
  if (!isLoggedIn()) return
  try {
    const r = await api.me()
    const u = r?.data || {}
    user.value = {
      name: u.fullName || u.email || 'Pengguna',
      role: (u.roles || []).includes('RECRUITER') ? 'Recruiter' : (u.roles?.[0] || 'Member'),
      email: u.email || user.value.email,
      title: u.title || user.value.title,
      avatar: u.avatarUrl || avatarBudi,
    }
  } catch { /* fallback demo */ }
})

async function logout() {
  showMenu.value = false
  try { await api.logout() } catch { clearTokens() }
  location.hash = '/login'
}
</script>

<template>
  <header class="topbar" @click="showMenu = false">
    <button type="button" class="topbar__bell" aria-label="Notifikasi"><img :src="bell" alt="" width="20" height="20" /></button>
    <div class="topbar__user" @click.stop="showMenu = !showMenu">
      <div class="topbar__user-text">
        <span class="topbar__name">{{ user.name }}</span>
        <span class="topbar__role">{{ user.role }}</span>
      </div>
      <img class="topbar__avatar" :src="user.avatar" :alt="user.name" width="40" height="40" />
      <!-- profile-menu (Figma 361:4014) -->
      <div v-if="showMenu" class="pmenu" @click.stop>
        <div class="pmenu__head">
          <p class="pmenu__name">{{ user.name }}</p>
          <p class="pmenu__email">{{ user.email }}</p>
          <p class="pmenu__role">{{ user.title }}</p>
        </div>
        <hr class="pmenu__sep" />
        <div class="pmenu__items">
          <a class="pmenu__item" href="#/settings/akun" @click="showMenu = false">
            <img :src="icSettings" alt="" width="17" height="18" /><span>Pengaturan</span>
          </a>
        </div>
        <hr class="pmenu__sep" />
        <button type="button" class="pmenu__logout" @click="logout">
          <img :src="icLogout" alt="" width="20" height="20" /><span>Keluar</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex; align-items: center; justify-content: flex-end; gap: 16px;
  width: 100%; padding: 20px 40px; background: var(--color-bg-default);
}
.topbar__bell { display: flex; padding: 10px; background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 99px; cursor: pointer; }
.topbar__user { position: relative; display: flex; align-items: center; gap: 12px; cursor: pointer; }
.topbar__user-text { display: flex; flex-direction: column; align-items: flex-end; }
.topbar__name { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: #000; white-space: nowrap; }
.topbar__role { font-family: var(--font-ui); font-size: 11px; color: #64748b; }
.topbar__avatar { border-radius: 20px; object-fit: cover; }
/* profile-menu (361:4014): w220 radius-16 Elevation/02 */
.pmenu {
  position: absolute; right: 0; top: 48px; z-index: 40;
  display: flex; flex-direction: column; width: 220px; overflow: hidden;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
  cursor: default;
}
.pmenu__head { display: flex; flex-direction: column; padding: 16px 16px 12px; }
.pmenu__name { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 600; font-size: 14px; line-height: 20px; color: var(--color-text-darker); white-space: nowrap; }
.pmenu__email { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 12px; line-height: 18px; color: var(--color-text-darker); overflow: hidden; text-overflow: ellipsis; }
.pmenu__role { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 10px; line-height: 16px; color: #9b9ca1; white-space: nowrap; }
.pmenu__sep { width: 100%; height: 0; margin: 0; border: none; border-top: 1px solid var(--color-stroke-lighter); }
.pmenu__items { display: flex; flex-direction: column; padding: 8px 0; }
.pmenu__item {
  display: flex; align-items: center; gap: 12px; padding: 10px 16px; text-decoration: none;
  font-family: 'Roboto', var(--font-ui), sans-serif; font-size: 16px; line-height: 24px; color: var(--color-text-body);
}
.pmenu__item:hover { background: #f6f7f9; }
.pmenu__logout {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; text-align: left;
  background: none; border: none; cursor: pointer;
  font-family: 'Roboto', var(--font-ui), sans-serif; font-size: 16px; line-height: 24px; color: #c55d53;
}
.pmenu__logout:hover { background: #fef2f2; }
</style>
