<script setup>
/** AppToast — toast sukses/gagal (Figma 408:5816 & 408:5835). */
defineProps({
  message: { type: String, required: true },
  variant: { type: String, default: 'success' }, // success | error
})
const emit = defineEmits(['close'])
</script>

<template>
  <div class="app-toast" :class="`app-toast--${variant}`" role="status">
    <span class="app-toast__icon">
      <svg v-if="variant === 'success'" width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M2.5 7.5 5.5 10.5 11.5 3.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M3.5 3.5 10.5 10.5M10.5 3.5 3.5 10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </span>
    <span class="app-toast__text">{{ message }}</span>
    <button type="button" class="app-toast__close" aria-label="Tutup" @click="emit('close')">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M3.5 3.5 10.5 10.5M10.5 3.5 3.5 10.5" :stroke="variant === 'success' ? '#33893c' : '#ef4444'" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.app-toast {
  position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 100;
  display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px;
  filter: drop-shadow(0 8px 12px rgba(0, 0, 0, 0.08));
}
.app-toast--success { background: #fafffb; border: 1px solid var(--color-feedback-success, #6acd75); }
.app-toast--error { background: #fef2f2; border: 1px solid #fca5a5; }
.app-toast__icon {
  display: flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; border-radius: 12px; flex-shrink: 0;
}
.app-toast--success .app-toast__icon { background: #33893c; border: 1px solid #33893c; }
.app-toast--error .app-toast__icon { background: #ef4444; border: 1px solid #ef4444; }
.app-toast__text { font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; white-space: nowrap; }
.app-toast--success .app-toast__text { color: #6acd75; }
.app-toast--error .app-toast__text { color: #ef4444; }
.app-toast__close {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 24px; height: 24px; border-radius: 12px; background: #fff; cursor: pointer;
}
.app-toast--success .app-toast__close { border: 1px solid #33893c; }
.app-toast--error .app-toast__close { border: 1px solid #ef4444; }
</style>
