<script setup>
/** PillButton — tombol pill design-system (Figma "Button", radius 40, h 48). */
import chevron from '../assets/icon-chevron.svg'

defineProps({
  variant: { type: String, default: 'primary' },  // primary | outline
  backArrow: { type: Boolean, default: false },   // panah kiri (tombol "Kembali")
  type: { type: String, default: 'button' },
})
</script>

<template>
  <button :type="type" class="pill-btn" :class="`pill-btn--${variant}`">
    <img v-if="backArrow" class="pill-btn__arrow" :src="chevron" alt="" width="18" height="18" />
    <span class="pill-btn__label"><slot /></span>
  </button>
</template>

<style scoped>
.pill-btn {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  height: 48px; padding: 12px 24px;
  border-radius: var(--radius-button); border: none; cursor: pointer;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px;
  font-feature-settings: 'lnum' 1, 'tnum' 1;
}
.pill-btn--primary { background: var(--color-brand-primary); color: #fff; }
.pill-btn--primary:hover { background: #0041cc; }
.pill-btn--outline {
  background: var(--color-bg-default);
  border: 1.5px solid var(--color-brand-primary);
  color: var(--color-brand-primary);
}
.pill-btn--outline:hover { background: var(--color-brand-primary-subtle); }
.pill-btn__arrow { transform: rotate(90deg); }
.pill-btn__label { flex: 1; text-align: center; }
</style>
