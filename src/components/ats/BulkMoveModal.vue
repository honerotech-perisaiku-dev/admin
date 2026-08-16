<script setup>
/**
 * BulkMoveModal — pindahkan beberapa kandidat sekaligus (Figma 202:8836).
 * Tombol "Ya, Pindahkan" disabled sampai tahap dipilih.
 */
import { ref } from 'vue'
import icClose from '../../assets/icon-close.svg'

defineProps({ count: { type: Number, required: true } })
const emit = defineEmits(['confirm', 'cancel'])
const OPTIONS = [
  { key: 'SCREENING', label: 'Penyaringan' },
  { key: 'INTERVIEW', label: 'Wawancara' },
  { key: 'OFFERED', label: 'Ditawarkan' },
  { key: 'HIRED', label: 'Diterima' },
  { key: 'REJECTED', label: 'Ditolak' },
]
const picked = ref('')
</script>

<template>
  <div class="bm-overlay" @click.self="emit('cancel')">
    <div class="bm-modal" role="dialog" aria-modal="true">
      <div class="bm-modal__head">
        <h2>Pindahkan {{ count }} Kandidat?</h2>
        <button type="button" class="bm-modal__close" aria-label="Tutup" @click="emit('cancel')">
          <img :src="icClose" alt="" width="10" height="10" />
        </button>
      </div>
      <p class="bm-modal__body">Semua kandidat terpilih akan dipindahkan ke tahap:</p>
      <label v-for="o in OPTIONS" :key="o.key" class="bm-option" :class="{ 'bm-option--on': picked === o.key }">
        <input v-model="picked" type="radio" name="bm-stage" :value="o.key" class="bm-option__input" />
        <span class="bm-option__box"></span>
        <span class="bm-option__label">{{ o.label }}</span>
      </label>
      <div class="bm-modal__foot">
        <button type="button" class="bm-btn bm-btn--outline" @click="emit('cancel')">Batal</button>
        <button type="button" class="bm-btn bm-btn--primary" :disabled="!picked" @click="picked && emit('confirm', picked)">Ya, Pindahkan</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bm-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; align-items: center; justify-content: center;
  background: rgba(15, 23, 42, 0.4);
}
.bm-modal {
  display: flex; flex-direction: column; gap: 16px; width: 426px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.bm-modal__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.bm-modal__head h2 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; line-height: 20px; color: var(--color-text-darker); }
.bm-modal__close {
  display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 384px; cursor: pointer;
}
.bm-modal__body { margin: 0; font-family: 'Open Sans', sans-serif; font-size: 14px; line-height: 20px; color: #475569; }
.bm-option {
  display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px;
  border: 1px solid var(--color-stroke-lighter); border-radius: 26px; cursor: pointer;
}
.bm-option--on { border-color: var(--color-brand-primary); }
.bm-option__input { position: absolute; opacity: 0; pointer-events: none; }
.bm-option__box {
  width: 16px; height: 16px; flex-shrink: 0;
  background: #fff; border: 1.5px solid #c7c7c7; border-radius: 7px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}
.bm-option--on .bm-option__box { background: var(--color-brand-primary); border-color: var(--color-brand-primary); }
.bm-option__label { font-family: 'Open Sans', sans-serif; font-size: 14px; line-height: 20px; color: #475569; white-space: nowrap; }
.bm-modal__foot { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.bm-btn { cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; border-radius: 20px; }
.bm-btn--outline { padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.bm-btn--primary { height: 40px; padding: 8px 12px; background: var(--color-brand-primary); border: none; color: #fff; }
.bm-btn--primary:disabled { background: var(--color-bg-disabled, #f6f4f4); color: #c5c6c9; cursor: not-allowed; }
</style>
