<script setup>
import { computed } from 'vue'
import briefcaseIcon from '../assets/icon-briefcase.svg'

const props = defineProps({
  activeStep: { type: Number, default: 1 },
  companyName: { type: String, default: '' },
})

const displayCompany = computed(() => {
  if (props.companyName) return props.companyName
  try {
    return JSON.parse(sessionStorage.getItem('pt_reg') || '{}').companyName || 'PT Maju Bersama'
  } catch {
    return 'PT Maju Bersama'
  }
})

const steps = [
  { title: 'Data perusahaan', description: 'Lengkapi profil perusahaan' },
  { title: 'Dokumen legal', description: 'Upload dokumen perusahaan' },
]
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <span class="sidebar__brand-icon">
        <img :src="briefcaseIcon" alt="" width="16" height="16" />
      </span>
      <span class="sidebar__brand-name">Perisaiku Talenta</span>
    </div>

    <div class="sidebar__onboarding">
      <div class="sidebar__intro">
        <h2>Halo,<br />{{ displayCompany }} 👋</h2>
        <p>Lengkapi informasi perusahaan Anda untuk verifikasi perusahaan Anda</p>
      </div>

      <nav class="sidebar__progress" aria-label="Progress onboarding">
        <p class="sidebar__section-title">Progress Onboarding</p>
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

    <div class="sidebar__support-card">
      <div class="sidebar__support-copy">
        <p class="sidebar__support-title">Butuh Bantuan?</p>
        <p class="sidebar__support-body">Tim kami siap membantu proses onboarding perusahaan Anda.</p>
      </div>
      <a href="mailto:support@perisaiku.com" class="sidebar__support-button">Hubungi Support</a>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 320px;
  min-height: 100vh;
  flex: 0 0 320px;
  padding: 40px;
  overflow: hidden;
  background: linear-gradient(155.536deg, #0041cc 0%, #0052ff 39.01%, #0ea5e9 78.021%);
  color: #fff;
  font-family: var(--font-product);
}
.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 32px;
}
.sidebar__brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 8px;
  background: #4361ee;
}
.sidebar__brand-name {
  font-family: var(--font-ui);
  font-size: 20px;
  font-weight: 700;
  line-height: 24px;
  white-space: nowrap;
}
.sidebar__onboarding {
  display: flex;
  flex-direction: column;
  gap: 64px;
  margin-top: 86px;
}
.sidebar__intro {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.sidebar__intro h2 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  line-height: 26px;
  letter-spacing: -0.21px;
}
.sidebar__intro p {
  margin: 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 24px;
}
.sidebar__progress {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.sidebar__section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  letter-spacing: 0.28px;
  text-transform: uppercase;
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
  align-items: flex-start;
  gap: 16px;
}
.step__number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border: 1px solid rgba(255, 255, 255, .28);
  border-radius: 50%;
  color: rgba(255, 255, 255, .5);
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
}
.step__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.step__title {
  color: rgba(255, 255, 255, .5);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.step__description {
  color: rgba(255, 255, 255, .3);
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}
.step--active .step__number {
  border-color: #fff;
  background: #fff;
  color: #0052ff;
}
.step--active .step__title,
.step--active .step__description { color: #fff; }
.sidebar__support-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 240px;
  margin-top: auto;
  padding: 16px;
  border: .5px solid rgba(255, 255, 255, .38);
  border-radius: 12px;
  background: rgba(240, 249, 255, .1);
}
.sidebar__support-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sidebar__support-title,
.sidebar__support-body { margin: 0; }
.sidebar__support-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.sidebar__support-body {
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}
.sidebar__support-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, .72);
  border-radius: 24px;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
  text-decoration: none;
}
</style>
