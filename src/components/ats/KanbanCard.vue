<script setup>
/**
 * KanbanCard — kartu kandidat pipeline (Figma 320:3888, versi kanonik EMP-07;
 * varian: 168:1709 set-jadwal · 168:1688 jadwal assigned · 196:381 hover · 320:4206 muted/ditolak).
 * - Seksi info SELALU berpemisah 0.5px (kecuali kartu muted/Ditolak)
 * - Kartu muted: bg #f6f4f4, nama #777980, tanggal kiri + rating kanan, tanpa created-by
 * - Note for Engineer (199:8809): checkbox subtle muncul di kanan-atas saat hover.
 */
import icWa from '../../assets/icon-whatsapp.svg'
import icStar from '../../assets/icon-star.svg'
import icVideo from '../../assets/icon-video.svg'
import icVideoBlue from '../../assets/icon-video-blue.svg'

defineProps({
  cand: { type: Object, required: true }, // {id,name,avatar,date,rating,interviewAt,canJoin,needSchedule,createdBy,muted,dateFirst,phone}
  selected: { type: Boolean, default: false },
  selectable: { type: Boolean, default: true },
})
const emit = defineEmits(['toggle', 'open', 'set-jadwal', 'join', 'dragstart'])
</script>

<template>
  <div
    class="kc" :class="{ 'kc--muted': cand.muted, 'kc--selected': selected }"
    draggable="true"
    @click="emit('open', cand)"
    @dragstart="$emit('dragstart', $event)"
  >
    <div class="kc__info" :class="{ 'kc__info--divided': !cand.muted }">
      <div class="kc__row1">
        <img class="kc__avatar" :src="cand.avatar" :alt="cand.name" width="20" height="20" />
        <span class="kc__name">{{ cand.name }}</span>
        <a
          v-if="cand.phone" class="kc__wa" :href="`https://wa.me/${cand.phone.replace(/\D/g, '')}`"
          target="_blank" rel="noopener" aria-label="WhatsApp" @click.stop
        ><img :src="icWa" alt="" width="16" height="16" /></a>
        <img v-else :src="icWa" alt="" width="16" height="16" />
        <span
          v-if="selectable" class="kc__check" :class="{ 'kc__check--on': selected }"
          role="checkbox" :aria-checked="selected" @click.stop="emit('toggle', cand)"
        ></span>
      </div>
      <div class="kc__row2" :class="{ 'kc__row2--date-first': cand.dateFirst }">
        <span v-if="cand.rating != null" class="kc__rating">
          <img :src="icStar" alt="" width="16" height="16" /><span>{{ cand.rating }}</span>
        </span>
        <span class="kc__date">{{ cand.date }}</span>
      </div>
    </div>

    <!-- Wawancara: jadwal assigned / set jadwal (EMP-07) -->
    <div v-if="cand.interviewAt" class="kc__chip">
      <img :src="icVideo" alt="" width="16" height="16" />
      <span class="kc__chip-text">{{ cand.interviewAt }}</span>
      <button v-if="cand.canJoin" type="button" class="kc__join" @click.stop="emit('join', cand)">Gabung</button>
    </div>
    <button v-else-if="cand.needSchedule" type="button" class="kc__set-jadwal" @click.stop="emit('set-jadwal', cand)">
      <img :src="icVideoBlue" alt="" width="16" height="16" /><span>Set Jadwal</span>
    </button>

    <p v-if="cand.createdBy" class="kc__created">Created by {{ cand.createdBy }}</p>
  </div>
</template>

<style scoped>
.kc {
  display: flex; flex-direction: column; gap: 12px; width: 100%; padding: 16px;
  background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; cursor: pointer;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.04));
}
.kc:hover { filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.1)); }
.kc--muted { background: var(--color-bg-surface2, #f6f4f4); }
.kc--muted .kc__name { color: var(--color-text-lighter, #777980); }
.kc--selected { border-color: var(--color-brand-primary); }
.kc__info { display: flex; flex-direction: column; gap: 5px; width: 100%; }
.kc__info--divided { border-bottom: 0.5px solid var(--color-stroke-lighter); padding-bottom: 8px; }
.kc__row1 { display: flex; align-items: flex-start; gap: 4px; width: 100%; }
.kc__avatar { border-radius: 50%; object-fit: cover; flex-shrink: 0; }
.kc__name {
  flex: 1; min-width: 0; margin-left: 6px;
  font-family: var(--font-heading); font-weight: 600; font-size: 14px; line-height: 20px; color: #0f172a;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.kc__wa { display: flex; flex-shrink: 0; }
/* Checkbox subtle — hanya tampak saat hover kartu atau saat terpilih */
.kc__check {
  display: none; width: 16px; height: 16px; flex-shrink: 0;
  background: #fff; border: 1.5px solid #c7c7c7; border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); cursor: pointer;
}
.kc:hover .kc__check, .kc__check--on { display: block; }
.kc__check--on { background: var(--color-brand-primary); border-color: var(--color-brand-primary); }
.kc__row2 { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.kc__row2--date-first { flex-direction: row-reverse; }
.kc__rating { display: flex; align-items: center; gap: 2px; font-family: var(--font-heading); font-size: 10px; color: var(--color-text-lighter); }
.kc__date { font-family: var(--font-heading); font-size: 10px; color: #94a3b8; white-space: nowrap; }
.kc__row2:not(.kc__row2--date-first) .kc__date { margin-left: auto; }
.kc__chip {
  display: flex; align-items: center; gap: 6px; width: 100%; padding: 4px 8px;
  background: #f0f9ff; border-radius: 4px;
}
.kc__chip-text { flex: 1; min-width: 0; font-family: var(--font-heading); font-weight: 600; font-size: 11px; color: #0284c7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kc__join {
  padding: 2px 4px; background: var(--color-brand-primary); border: none; border-radius: 3px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 10px; color: #fff; white-space: nowrap;
}
.kc__set-jadwal {
  display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; padding: 4px 8px;
  background: #fff; border: 1px solid var(--color-brand-primary); border-radius: 11px; cursor: pointer;
  font-family: var(--font-heading); font-weight: 600; font-size: 11px; color: var(--color-brand-primary);
}
.kc__created { margin: 0; width: 100%; font-family: var(--font-heading); font-size: 10px; color: #94a3b8; text-align: center; }
</style>
