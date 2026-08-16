<script setup>
/**
 * ScheduleInterviewModal — jadwalkan video interview (Figma 320:5209, EMP-07).
 * POST /employer/interviews {applicationId, scheduledAt, durationMinutes, note} —
 * kandidat harus berada di tahap INTERVIEW.
 */
import { ref, computed } from 'vue'
import icClose from '../../assets/icon-close.svg'
import icCalendar from '../../assets/icon-calendar.svg'

const props = defineProps({ name: { type: String, required: true } })
const emit = defineEmits(['confirm', 'cancel'])

const when = ref('')
const duration = ref(30)
const note = ref('')
const error = ref('')

const minWhen = computed(() => {
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
})

function submit() {
  error.value = ''
  if (!when.value) { error.value = 'Tanggal & waktu wajib diisi'; return }
  if (new Date(when.value) < new Date()) { error.value = 'Waktu interview harus sekarang atau setelahnya'; return }
  const dur = Number(duration.value) || 30
  if (dur < 1 || dur > 90) { error.value = 'Durasi maksimal 90 menit'; return }
  emit('confirm', { scheduledAt: new Date(when.value).toISOString(), durationMinutes: dur, note: note.value || undefined })
}
</script>

<template>
  <div class="si-overlay" @click.self="emit('cancel')">
    <div class="si-modal" role="dialog" aria-modal="true">
      <div class="si-modal__head">
        <div class="si-modal__titles">
          <h2>Jadwalkan Interview</h2>
          <p>Kandidat: <strong>{{ name }}</strong></p>
        </div>
        <button type="button" class="si-modal__close" aria-label="Tutup" @click="emit('cancel')">
          <img :src="icClose" alt="" width="12" height="12" />
        </button>
      </div>

      <div class="si-form">
        <div class="si-field">
          <span class="si-field__label">Tanggal &amp; waktu <em>*</em></span>
          <div class="si-input">
            <img :src="icCalendar" alt="" width="16" height="17" />
            <input v-model="when" type="datetime-local" :min="minWhen" />
          </div>
          <p class="si-field__help">Waktu interview harus sekarang atau setelahnya. Akan tersinkron ke Google Calendar.</p>
        </div>
        <div class="si-field">
          <span class="si-field__label">Durasi (menit)</span>
          <div class="si-input si-input--narrow">
            <input v-model="duration" type="number" min="1" max="90" />
          </div>
          <p class="si-field__help">Maks 90 menit, default 30 menit.</p>
        </div>
        <div class="si-field">
          <span class="si-field__label">Catatan undangan</span>
          <div class="si-input si-input--area">
            <textarea v-model="note" maxlength="500" placeholder="Contoh: siapkan portofolio terbaru..."></textarea>
          </div>
          <p class="si-field__count">{{ note.length }}/500</p>
        </div>
        <p v-if="error" class="si-error">{{ error }}</p>
      </div>

      <div class="si-foot">
        <button type="button" class="si-btn si-btn--outline" @click="emit('cancel')">Batal</button>
        <button type="button" class="si-btn si-btn--primary" @click="submit">Jadwalkan Interview</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.si-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; align-items: center; justify-content: center;
  background: rgba(15, 23, 42, 0.4);
}
.si-modal {
  display: flex; flex-direction: column; gap: 24px; width: 546px; padding: 32px;
  background: #fff; border-radius: 24px;
  filter: drop-shadow(0 4px 3px rgba(0, 0, 0, 0.1)) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.06));
}
.si-modal__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.si-modal__titles { display: flex; flex-direction: column; gap: 4px; }
.si-modal__titles h2 { margin: 0; font-family: var(--font-ui); font-weight: 800; font-size: 24px; color: #111827; }
.si-modal__titles p { margin: 0; font-family: var(--font-ui); font-size: 16px; color: #6b7280; }
.si-modal__titles strong { font-weight: 600; color: #111827; }
.si-modal__close {
  display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; flex-shrink: 0;
  background: #f3f4f6; border: none; border-radius: 16px; cursor: pointer;
}
.si-form { display: flex; flex-direction: column; gap: 20px; }
.si-field { display: flex; flex-direction: column; gap: 8px; }
.si-field__label { font-family: var(--font-ui); font-weight: 600; font-size: 14px; color: #4b5563; }
.si-field__label em { font-style: normal; color: var(--color-brand-accent); }
.si-input {
  display: flex; align-items: center; gap: 12px; height: 48px; padding: 0 16px;
  border: 1px solid var(--color-stroke-lighter); border-radius: 14px;
}
.si-input input, .si-input textarea {
  flex: 1; min-width: 0; border: none; outline: none; background: none;
  font-family: var(--font-ui); font-size: 16px; color: #111827;
}
.si-input input::placeholder, .si-input textarea::placeholder { color: #94a3b8; }
.si-input--narrow { width: 150px; }
.si-input--area { height: 80px; align-items: stretch; padding: 12px 16px; }
.si-input--area textarea { resize: none; }
.si-field__help { margin: 0; font-family: var(--font-ui); font-size: 13px; line-height: 1.5; color: #94a3b8; }
.si-field__count { margin: 0; align-self: flex-end; font-family: var(--font-ui); font-weight: 600; font-size: 12px; color: #94a3b8; }
.si-error { margin: 0; font-family: var(--font-ui); font-size: 13px; color: var(--color-feedback-danger); }
.si-foot { display: flex; justify-content: flex-end; gap: 12px; }
.si-btn { cursor: pointer; font-family: var(--font-ui); font-weight: 700; font-size: 16px; border-radius: 24px; padding: 14px 24px; }
.si-btn--outline { width: 100px; padding: 14px 0; background: #fff; border: 1px solid var(--color-stroke-lighter); color: #374151; }
.si-btn--primary { background: var(--color-brand-primary); border: none; color: #fff; }
</style>
