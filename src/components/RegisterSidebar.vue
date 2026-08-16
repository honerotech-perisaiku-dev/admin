<script setup>
/**
 * RegisterSidebar — sidebar gradien dengan langkah pendaftaran (Figma: node 12:6).
 */
import briefcaseIcon from '../assets/icon-briefcase.svg'

defineProps({
  activeStep: { type: Number, default: 1 },
  steps: {
    type: Array,
    default: () => [
      { title: 'Akun & Keamanan', description: 'Data login dan keamanan akun' },
      { title: 'Data Perusahaan', description: 'Informasi profil perusahaan' },
      { title: 'Dokumen Legal', description: 'Verifikasi legalitas usaha' },
      { title: 'Verifikasi Admin', description: 'Pengecekan data oleh tim' },
    ],
  },
})
</script>

<template>
  <aside class="sidebar">
    <!-- ornamen lingkaran -->
    <span class="sidebar__ellipse sidebar__ellipse--top" aria-hidden="true"></span>
    <span class="sidebar__ellipse sidebar__ellipse--bottom" aria-hidden="true"></span>

    <div class="sidebar__top">
      <div class="sidebar__brand">
        <span class="sidebar__brand-icon">
          <img :src="briefcaseIcon" alt="" width="16" height="16" />
        </span>
        <span class="sidebar__brand-name">Perisaiku Talenta</span>
      </div>

      <nav class="sidebar__steps-block" aria-label="Langkah pendaftaran">
        <p class="sidebar__section-title">Langkah Pendaftaran</p>
        <ol class="sidebar__steps">
          <li
            v-for="(step, i) in steps"
            :key="step.title"
            class="step"
            :class="{ 'step--active': i + 1 <= activeStep }"
          >
            <span class="step__number">{{ i + 1 }}</span>
            <span class="step__text">
              <span class="step__title">{{ step.title }}</span>
              <span class="step__description">{{ step.description }}</span>
            </span>
          </li>
        </ol>
      </nav>
    </div>

    <div class="sidebar__info-card">
      <p class="sidebar__info-title">Kenapa perlu verifikasi?</p>
      <p class="sidebar__info-body">
        Verifikasi diperlukan untuk memastikan keamanan platform dan validitas
        perusahaan yang mendaftar.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 320px;
  flex-shrink: 0;
  padding: 40px;
  overflow: hidden;
  background-image: var(--gradient-sidebar);
  color: #fff;
}
.sidebar__ellipse {
  position: absolute;
  width: 292px;
  height: 292px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}
.sidebar__ellipse--top { top: -82px; left: 116px; }
.sidebar__ellipse--bottom { bottom: -152px; left: -110px; }

.sidebar__top {
  display: flex;
  flex-direction: column;
  gap: 185px;
  position: relative;
}
.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sidebar__brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--color-brand-logo);
}
.sidebar__brand-name {
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 20px;
  color: #fff;
  white-space: nowrap;
}

.sidebar__steps-block {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
}
.sidebar__section-title {
  margin: 0;
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #fff;
}
.sidebar__steps {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.step {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  width: 100%;
}
.step__number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  font-family: var(--font-ui);
  font-weight: 700;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
}
.step__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.step__title {
  font-family: var(--font-ui);
  font-weight: 600;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
}
.step__description {
  font-family: var(--font-ui);
  font-weight: 400;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.25);
  white-space: nowrap;
}
/* Step aktif */
.step--active .step__number {
  background: var(--color-bg-default);
  border: none;
  color: var(--color-brand-primary);
}
.step--active .step__title { color: #fff; }
.step--active .step__description { color: #fff; }

.sidebar__info-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  border: 0.5px solid var(--color-stroke-lighter);
  background: rgba(240, 249, 255, 0.1);
}
.sidebar__info-title {
  margin: 0;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 14px;
  line-height: 20px;
  color: #fff;
}
.sidebar__info-body {
  margin: 0;
  font-family: var(--font-heading);
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  color: #fff;
}
</style>
