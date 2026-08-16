<script setup>
/** DashSidebar — sidebar dashboard employer (Figma 72:841). */
import shieldCheck from '../../assets/icon-shield-check.svg'
import icDashboard from '../../assets/icon-nav-dashboard.svg'
import icBriefcase from '../../assets/icon-nav-briefcase.svg'
import icUsers from '../../assets/icon-nav-users.svg'
import icUsersSub from '../../assets/icon-nav-users-sub.svg'
import icChart from '../../assets/icon-nav-chart.svg'
import chevron from '../../assets/icon-chevron-down.svg'

defineProps({ active: { type: String, default: 'dashboard' } })
</script>

<template>
  <aside class="dash-sidebar">
    <div class="dash-sidebar__logo">
      <span class="dash-sidebar__logo-icon"><img :src="shieldCheck" alt="" width="20" height="20" /></span>
      <span class="dash-sidebar__logo-name">Perisaiku Talenta</span>
    </div>
    <nav class="dash-sidebar__menu">
      <a class="nav-item" :class="{ 'nav-item--active': active === 'dashboard' }" href="#/dashboard">
        <img :src="icDashboard" alt="" width="20" height="20" /><span>Dashboard</span>
      </a>
      <a class="nav-item" :class="{ 'nav-item--active': active === 'lowongan' }" href="#">
        <img :src="icBriefcase" alt="" width="20" height="20" /><span>Lowongan</span>
      </a>
      <div class="nav-group">
        <a class="nav-item" :class="{ 'nav-item--parent-active': ['pipeline', 'kandidat'].includes(active) }" href="#">
          <img :src="icUsers" alt="" width="20" height="20" /><span>Manajemen Kandidat</span>
          <img class="nav-item__chevron" :src="chevron" alt="" width="10" height="6" />
        </a>
        <a class="nav-item nav-item--sub" :class="{ 'nav-item--sub-active': active === 'pipeline' }" href="#/pipeline">
          <img :src="icUsersSub" alt="" width="20" height="20" /><span>Pipeline</span>
        </a>
        <a class="nav-item nav-item--sub" :class="{ 'nav-item--sub-active': active === 'kandidat' }" href="#">
          <img :src="icUsersSub" alt="" width="20" height="20" /><span>List Kandidat</span>
        </a>
      </div>
      <a class="nav-item" :class="{ 'nav-item--active': active === 'analitik' }" href="#">
        <img :src="icChart" alt="" width="20" height="20" /><span>Analitik</span>
      </a>
    </nav>
  </aside>
</template>

<style scoped>
.dash-sidebar {
  display: flex; flex-direction: column; gap: 32px;
  width: 260px; flex-shrink: 0; padding: 24px; align-self: stretch;
  background: #fff; border-right: 1px solid var(--color-stroke-lighter);
}
.dash-sidebar__logo { display: flex; align-items: center; gap: 12px; }
.dash-sidebar__logo-icon {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border-radius: 8px; background: var(--color-brand-primary);
}
.dash-sidebar__logo-name {
  font-family: var(--font-heading); font-weight: 700;
  font-size: 18px; color: var(--color-brand-primary); white-space: nowrap;
}
.dash-sidebar__menu { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.nav-group { display: flex; flex-direction: column; width: 100%; }
.nav-item {
  display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 12px 16px; border-radius: 8px; text-decoration: none;
  font-family: var(--font-heading); font-weight: 600;
  font-size: 14px; line-height: 20px; color: var(--color-text-body);
}
.nav-item:hover { background: #f6f7f9; }
.nav-item span { white-space: nowrap; }
.nav-item--active { background: #ebf2ff; color: #0044d2; }
.nav-item--sub { padding: 8px 16px; }
.nav-item--parent-active { color: var(--color-brand-primary); }
.nav-item--sub-active { background: #ebf2ff; color: var(--color-brand-primary); }
.nav-item__chevron { margin-left: auto; }
</style>
