<script setup>
import briefcaseIcon from '../assets/icon-briefcase.svg'
import dashboardIllustration from '../assets/register-hero-dashboard.png'

defineProps({
  variant: { type: String, default: 'login' },
})
</script>

<template>
  <aside class="auth-hero" :class="`auth-hero--${variant}`">
    <div class="auth-hero__brand">
      <span class="auth-hero__brand-icon">
        <img :src="briefcaseIcon" alt="" width="16" height="16" />
      </span>
      <span class="auth-hero__brand-name">Perisaiku Talenta</span>
    </div>

    <div v-if="variant === 'register'" class="auth-hero__register-content">
      <div class="auth-hero__texts auth-hero__texts--register">
        <h2 class="auth-hero__headline">
          Mulai rekrut talenta <span class="auth-hero__accent">terbaik Anda.</span>
        </h2>
        <p class="auth-hero__sub">
          Kelola seluruh proses rekrutmen - dari posting lowongan hingga video interview -
          dalam satu platform terintegrasi.
        </p>
      </div>
      <img
        class="auth-hero__dashboard"
        :src="dashboardIllustration"
        alt="Tampilan dashboard Perisaiku Talenta"
        width="633"
        height="477"
      />
    </div>

    <div v-else class="auth-hero__texts auth-hero__texts--login">
      <h2 class="auth-hero__headline">
        Rekrut talenta terbaik, <span class="auth-hero__accent">lebih cepat</span> dari sebelumnya.
      </h2>
      <p class="auth-hero__sub">
        Kelola seluruh proses rekrutmen - dari posting lowongan hingga video interview -
        dalam satu platform terintegrasi.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.auth-hero {
  position: relative;
  width: 50%;
  min-width: 0;
  height: 100vh;
  min-height: 900px;
  padding: 40px;
  overflow: hidden;
  background: linear-gradient(155.536deg, #0041cc 0%, #0052ff 39.01%, #0ea5e9 78.021%);
  color: #fff;
}
.auth-hero__brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 32px;
}
.auth-hero__brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 8px;
  background: #4361ee;
}
.auth-hero__brand-name {
  font-family: var(--font-ui);
  font-size: 20px;
  font-weight: 700;
  line-height: 24px;
  white-space: nowrap;
}
.auth-hero__texts {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
  max-width: 640px;
}
.auth-hero__texts--login { margin-top: 185px; }
.auth-hero__register-content {
  display: flex;
  flex-direction: column;
  margin-top: 76px;
}
.auth-hero__texts--register { gap: 24px; }
.auth-hero__headline {
  margin: 0;
  font-family: var(--font-ui);
  font-size: 56px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -1.12px;
  color: #fff;
}
.auth-hero__accent { color: #35bafb; }
.auth-hero__sub {
  width: 100%;
  max-width: 620px;
  margin: 0;
  font-family: var(--font-ui);
  font-size: 18px;
  font-weight: 400;
  line-height: 1.5;
  color: #e5e7eb;
}
.auth-hero__dashboard {
  display: block;
  width: 633px;
  height: 477px;
  margin-top: 36px;
  object-fit: contain;
  object-position: left top;
}

@media (max-width: 1100px) {
  .auth-hero { padding: 32px; }
  .auth-hero__headline { font-size: 44px; }
  .auth-hero__dashboard { width: 100%; height: auto; }
}
@media (max-width: 900px) {
  .auth-hero { display: none; }
}
</style>
