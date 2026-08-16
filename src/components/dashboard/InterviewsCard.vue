<script setup>
/**
 * InterviewsCard — Wawancara Mendatang (Figma 72:1062 / empty 68:185).
 * Note Figma: klik masuk ke kandidat page.
 */
import calendar from '../../assets/icon-calendar.svg'

defineProps({
  // [{ name, avatar, role, time, date }]
  items: { type: Array, default: () => [] },
})
const emit = defineEmits(['open'])
</script>

<template>
  <section class="itv-card">
    <h3 class="itv-card__title">Wawancara Mendatang</h3>
    <div v-if="items.length" class="itv-card__list">
      <button v-for="it in items" :key="it.name" type="button" class="itv-row" @click="emit('open', it)">
        <img class="itv-row__avatar" :src="it.avatar" :alt="it.name" width="40" height="40" />
        <span class="itv-row__info">
          <span class="itv-row__name">{{ it.name }}</span>
          <span class="itv-row__role">{{ it.role }}</span>
        </span>
        <span class="itv-row__when">
          <span class="itv-row__time">{{ it.time }}</span>
          <span class="itv-row__date">{{ it.date }}</span>
        </span>
      </button>
    </div>
    <div v-else class="itv-card__empty">
      <img :src="calendar" alt="" width="32" height="32" />
      <p>Tidak ada wawancara hari ini</p>
    </div>
  </section>
</template>

<style scoped>
.itv-card {
  display: flex; flex-direction: column; gap: 20px;
  width: 380px; flex-shrink: 0; align-self: stretch; padding: 24px;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.itv-card__title {
  margin: 0; font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-body); white-space: nowrap;
}
.itv-card__list { display: flex; flex-direction: column; gap: 20px; width: 100%; }
.itv-row {
  display: flex; align-items: center; gap: 12px; width: 100%;
  border: none; background: none; padding: 0; cursor: pointer; text-align: left;
}
.itv-row:hover .itv-row__name { color: var(--color-brand-primary); }
.itv-row__avatar { border-radius: 8px; object-fit: cover; flex-shrink: 0; }
.itv-row__info { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.itv-row__name { font-family: var(--font-ui); font-weight: 600; font-size: 14px; color: #000; white-space: nowrap; }
.itv-row__role { font-family: var(--font-ui); font-weight: 400; font-size: 12px; color: #64748b; white-space: nowrap; }
.itv-row__when { display: flex; flex-direction: column; gap: 2px; align-items: flex-end; flex-shrink: 0; }
.itv-row__time { font-family: var(--font-ui); font-weight: 700; font-size: 12px; color: var(--color-brand-primary); white-space: nowrap; }
.itv-row__date { font-family: var(--font-ui); font-weight: 400; font-size: 9px; color: var(--color-text-lighter); }
.itv-card__empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  padding: 24px 0;
}
.itv-card__empty p {
  margin: 0; font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter);
}
</style>
