<script setup>
/**
 * ImageCropModal — "Pop Up Atur Gambar" (Figma 361:4034):
 * preview + area crop persegi (dashed), slider zoom (aksen #ff6b35) + Reset.
 * Hasil: crop persegi via canvas → Blob JPEG (emit 'confirm').
 */
import { ref, onMounted, watch } from 'vue'
import icClose from '../../assets/icon-close.svg'

const props = defineProps({ file: { type: File, required: true } })
const emit = defineEmits(['confirm', 'cancel'])

const url = ref('')
const zoom = ref(1)
const img = new Image()
const loaded = ref(false)

onMounted(() => {
  url.value = URL.createObjectURL(props.file)
  img.onload = () => { loaded.value = true }
  img.src = url.value
})

function reset() { zoom.value = 1 }

function confirm() {
  if (!loaded.value) return
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size; canvas.height = size
  const ctx = canvas.getContext('2d')
  // crop persegi dari tengah gambar, diperbesar sesuai zoom
  const base = Math.min(img.width, img.height) / zoom.value
  const sx = (img.width - base) / 2
  const sy = (img.height - base) / 2
  ctx.drawImage(img, sx, sy, base, base, 0, 0, size, size)
  canvas.toBlob(b => emit('confirm', b), 'image/jpeg', 0.9)
}
watch(zoom, v => { if (v < 1) zoom.value = 1 })
</script>

<template>
  <div class="ic-overlay" @click.self="emit('cancel')">
    <div class="ic-modal" role="dialog" aria-modal="true">
      <div class="ic-modal__head">
        <h2>Atur Gambar</h2>
        <button type="button" class="ic-modal__close" aria-label="Tutup" @click="emit('cancel')">
          <img :src="icClose" alt="" width="10" height="10" />
        </button>
      </div>
      <div class="ic-body">
        <div class="ic-preview">
          <img v-if="url" :src="url" alt="" :style="{ transform: `scale(${zoom})` }" />
          <span class="ic-crop-box"></span>
        </div>
        <div class="ic-controls">
          <span class="ic-zoom-icon ic-zoom-icon--sm"></span>
          <input v-model.number="zoom" type="range" min="1" max="3" step="0.05" class="ic-range" />
          <span class="ic-zoom-icon ic-zoom-icon--lg"></span>
          <button type="button" class="ic-reset" @click="reset">Reset</button>
        </div>
      </div>
      <div class="ic-foot">
        <button type="button" class="ic-btn ic-btn--outline" @click="emit('cancel')">Batal</button>
        <button type="button" class="ic-btn ic-btn--primary" @click="confirm">Simpan</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ic-overlay {
  position: fixed; inset: 0; z-index: 95;
  display: flex; align-items: center; justify-content: center;
  background: rgba(15, 23, 42, 0.4);
}
.ic-modal {
  display: flex; flex-direction: column; gap: 16px; width: 374px; padding: 24px;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.ic-modal__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.ic-modal__head h2 { margin: 0; font-family: 'Open Sans', sans-serif; font-weight: 700; font-size: 18px; line-height: 20px; color: var(--color-text-darker); }
.ic-modal__close {
  display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  background: #f3f4f6; border: 1px solid #f3f4f6; border-radius: 384px; cursor: pointer;
}
.ic-body { display: flex; flex-direction: column; gap: 19px; align-items: center; }
.ic-preview {
  position: relative; width: 326px; height: 250px; border-radius: 12px;
  background: #d9d9d9; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.ic-preview img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.1s; }
.ic-crop-box {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 248px; height: 248px; border-radius: 3px;
  border: 3px dashed #9b9ca1; background: rgba(255, 255, 255, 0.3); opacity: 0.87;
  pointer-events: none;
}
.ic-controls { display: flex; align-items: center; gap: 8px; }
.ic-zoom-icon { border: 1.5px solid #9b9ca1; border-radius: 3px; }
.ic-zoom-icon--sm { width: 10px; height: 10px; }
.ic-zoom-icon--lg { width: 15px; height: 15px; }
.ic-range { width: 122px; accent-color: var(--color-brand-accent); }
.ic-reset {
  padding: 4px 20px; background: none; border: none; border-radius: 4px; cursor: pointer;
  font-family: 'Open Sans', sans-serif; font-weight: 600; font-size: 10px; line-height: 16px; color: var(--color-brand-primary);
}
.ic-foot { display: flex; justify-content: flex-end; gap: 12px; padding-top: 16px; }
.ic-btn { cursor: pointer; font-family: var(--font-heading); font-weight: 700; font-size: 14px; line-height: 20px; border-radius: 20px; }
.ic-btn--outline { padding: 8px 20px; background: #fff; border: 1.5px solid var(--color-stroke-default); color: var(--color-text-darker); }
.ic-btn--primary { height: 40px; padding: 8px 12px; background: var(--color-brand-primary); border: none; color: #fff; }
</style>
