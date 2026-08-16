<script setup>
import briefcaseIcon from '../assets/icon-briefcase.svg'
</script>

<template>
  <header class="public-header">
    <a class="public-header__brand" href="#/login" aria-label="Perisaiku Talenta">
      <span class="public-header__brand-icon">
        <img :src="briefcaseIcon" alt="" width="16" height="16" />
      </span>
      <span>Perisaiku Talenta</span>
    </a>
    <div class="public-header__support">
      <span>Butuh Bantuan?</span>
      <a href="mailto:support@perisaiku.com">Hubungi Support</a>
    </div>
  </header>
</template>

<style scoped>
.public-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 80px;
  padding: 0 80px;
  border-bottom: 1px solid #e6e6e7;
  background: #fff;
  font-family: var(--font-product);
}
.public-header__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #4c4f59;
  font-size: 18px;
  font-weight: 700;
  line-height: 24px;
  text-decoration: none;
}
.public-header__brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #4361ee;
}
.public-header__support {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  line-height: 20px;
  color: #777980;
}
.public-header__support a {
  color: #0052ff;
  font-weight: 700;
  text-decoration: none;
}
@media (max-width: 720px) {
  .public-header { height: 68px; padding: 0 20px; }
  .public-header__support span { display: none; }
}
</style>
