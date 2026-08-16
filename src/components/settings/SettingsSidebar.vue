<script setup>
/** SettingsSidebar — sidebar halaman pengaturan (Figma 361:3840): tombol kembali + seksi USER & COMPANY. */
import shieldCheck from '../../assets/icon-shield-check.svg'
import icArrowLeft from '../../assets/icon-arrow-left.svg'
import icUser from '../../assets/icon-user.svg'
import icBell from '../../assets/icon-bell.svg'
import icBuilding from '../../assets/icon-building-nav.svg'
import icUsers from '../../assets/icon-users-set.svg'
import icCard from '../../assets/icon-credit-card.svg'

defineProps({ active: { type: String, default: 'akun' } }) // akun | notifikasi | perusahaan | team | billing
</script>

<template>
  <aside class="set-sidebar">
    <div class="set-sidebar__logo">
      <span class="set-sidebar__logo-icon"><img :src="shieldCheck" alt="" width="20" height="20" /></span>
      <span class="set-sidebar__logo-name">Perisaiku Talenta</span>
    </div>
    <a class="set-back" href="#/dashboard">
      <img :src="icArrowLeft" alt="" width="16" height="16" />
      <span>Kembali ke Dashboard</span>
    </a>
    <nav class="set-group">
      <p class="set-group__title">USER</p>
      <div class="set-group__items">
        <a class="set-item" :class="{ 'set-item--active': active === 'akun' }" href="#/settings/akun">
          <img :src="icUser" alt="" width="20" height="20" /><span>Profil Saya</span>
        </a>
        <a class="set-item" :class="{ 'set-item--active': active === 'notifikasi' }" href="#">
          <img :src="icBell" alt="" width="20" height="20" /><span>Preferensi Notifikasi</span>
        </a>
      </div>
    </nav>
    <nav class="set-group">
      <p class="set-group__title">COMPANY</p>
      <div class="set-group__items">
        <a class="set-item" :class="{ 'set-item--active': active === 'perusahaan' }" href="#/settings/perusahaan">
          <img :src="icBuilding" alt="" width="20" height="20" /><span>Profil Perusahaan</span>
        </a>
        <a class="set-item" :class="{ 'set-item--active': active === 'team' }" href="#">
          <img :src="icUsers" alt="" width="20" height="20" /><span>Team &amp; Hak Akses</span>
        </a>
        <a class="set-item" :class="{ 'set-item--active': active === 'billing' }" href="#">
          <img :src="icCard" alt="" width="20" height="20" /><span>Billing &amp; Langganan</span>
        </a>
      </div>
    </nav>
  </aside>
</template>

<style scoped>
.set-sidebar {
  display: flex; flex-direction: column; gap: 32px;
  width: 260px; flex-shrink: 0; padding: 24px; align-self: stretch;
  background: #fff; border-right: 1px solid var(--color-stroke-lighter);
}
.set-sidebar__logo { display: flex; align-items: center; gap: 12px; }
.set-sidebar__logo-icon {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border-radius: 8px; background: var(--color-brand-primary);
}
.set-sidebar__logo-name { font-family: var(--font-heading); font-weight: 700; font-size: 18px; color: var(--color-brand-primary); white-space: nowrap; }
.set-back {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px;
  border: 1px solid var(--color-stroke-lighter); border-radius: 8px; text-decoration: none;
  font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
.set-back:hover { background: #f6f7f9; }
.set-back span { white-space: nowrap; }
.set-group { display: flex; flex-direction: column; gap: 12px; width: 100%; }
.set-group__title { margin: 0; font-family: var(--font-heading); font-weight: 700; font-size: 11px; letter-spacing: 0.02em; text-transform: uppercase; color: #64748b; }
.set-group__items { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.set-item {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px;
  border-radius: 8px; text-decoration: none;
  font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
.set-item:hover { background: #f6f7f9; }
.set-item span { white-space: nowrap; }
.set-item--active { background: #ebf2ff; color: var(--color-brand-primary); }
</style>
