<script setup>
/**
 * ConfirmMoveModal — konfirmasi pindah tahap 1 kandidat (Figma 190:4296).
 * variant="danger" dipakai untuk aksi Tolak.
 */
import icClose from '../../assets/icon-close.svg'

defineProps({
  name: { type: String, required: true },
  stage: { type: String, required: true },   // label tahap tujuan
  variant: { type: String, default: 'primary' }, // primary | danger
})
const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div class="cm-overlay" @click.self="emit('cancel')">
    <div class="cm-modal" role="dialog" aria-modal="true">
      <div class="cm-modal__head">
        <h2>{{ variant === 'danger' ? 'Tolak Kandidat?' : 'Pindahkan Kandidat?' }}</h2>
        <button type="button" class="cm-modal__close" aria-label="Tutup" @click="emit('cancel')">
          <img :src="icClose" alt="" width="10" height="10" />
        </button>
      </div>
      <p class="cm-modal__body">
        Apakah Anda yakin ingin {{ variant === 'danger' ? 'menolak' : 'memindahkan' }}
        <strong class="cm-modal__name">{{ name }}</strong><template v-if="variant !== 'danger'"> ke tahap
        <strong class="cm-modal__stage">{{ stage }}</strong></template>?
      </p>
      <div class="cm-modal__foot">
        <button type="button" class="cm-btn cm-btn--outline" @click="emit('cancel')">Batal</button>
        <button type="button" class="cm-btn" :class="variant === 'danger' ? 'cm-btn--danger' : 'cm-btn--primary'" @click="emit('confirm')">
          {{ variant === 'danger' ? 'Ya, Tolak' : 'Ya, Pindahkan' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cm-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; align-items: center; justify-content: center;
  background: rgba(15, 23, 42, 0.4);
}
.cm-modal {
  display: flex; flex-direction: column; gap: 16px; width: 426px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.cm-modal__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.cm-modal__head h2 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; line-height: 20px; color: var(--color-text-darker); }
.cm-modal__close {
  display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 384px; cursor: pointer;
}
.cm-modal__body { margin: 0; font-family: var(--font-ui); font-size: 14px; line-height: 20px; color: #475569; }
.cm-modal__name { font-family: var(--font-heading); font-weight: 600; color: #0f172a; }
.cm-modal__stage { font-family: var(--font-heading); font-weight: 600; color: var(--color-brand-primary); }
.cm-modal__foot { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.cm-btn { cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; border-radius: 20px; }
.cm-btn--outline { padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.cm-btn--primary { height: 40px; padding: 8px 12px; background: var(--color-brand-primary); border: none; color: #fff; }
.cm-btn--danger { height: 40px; padding: 8px 12px; background: var(--color-feedback-danger); border: none; color: #fff; }
</style>
