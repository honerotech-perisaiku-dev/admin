<script setup>
/**
 * PopularJobsCard — Lowongan Populer (Figma 72:964 / empty 72:1379).
 * Note Figma: sumber = count pelamar per lowongan (join lowongan);
 * filter status = Published; sort desc jumlah pelamar; LIMIT TOP 5.
 * Klik baris → pipeline page masing-masing job.
 */
import { computed } from 'vue'
import usersDark from '../../assets/icon-users-dark.svg'
import inbox from '../../assets/icon-inbox.svg'

const props = defineProps({
  // [{ title, createdAt, applicants, closeInDays }]
  jobs: { type: Array, default: () => [] },
})
const emit = defineEmits(['open'])

const top5 = computed(() => [...props.jobs].sort((a, b) => b.applicants - a.applicants).slice(0, 5))
const maxApplicants = computed(() => Math.max(...top5.value.map(j => j.applicants), 1))
</script>

<template>
  <section class="pop-card">
    <div class="pop-card__titles">
      <h3 class="pop-card__title">Lowongan Populer</h3>
      <p class="pop-card__subtitle">Sejak lowongan dibuka</p>
    </div>
    <hr class="pop-card__divider" />

    <div v-if="top5.length" class="pop-card__rows">
      <template v-for="(j, i) in top5" :key="j.title">
        <button type="button" class="pop-row" @click="emit('open', j)">
          <span class="pop-row__rank">{{ i + 1 }}</span>
          <span class="pop-row__info">
            <span class="pop-row__job">{{ j.title }}</span>
            <span class="pop-row__date">Dibuat pada {{ j.createdAt }}</span>
          </span>
          <span class="pop-row__track">
            <span class="pop-row__fill" :style="{ width: (j.applicants / maxApplicants) * 100 + '%' }"></span>
          </span>
          <span class="pop-row__right">
            <span class="pop-row__count"><img :src="usersDark" alt="" width="10" height="10" />{{ j.applicants }}</span>
            <span class="pop-row__close">Tutup {{ j.closeInDays }} hari lagi</span>
          </span>
        </button>
        <hr v-if="i < top5.length - 1" class="pop-card__row-divider" />
      </template>
    </div>

    <div v-else class="pop-card__empty">
      <img :src="inbox" alt="" width="32" height="32" />
      <p>Belum ada lowongan</p>
    </div>
  </section>
</template>

<style scoped>
.pop-card {
  display: flex; flex-direction: column; gap: 20px;
  flex: 1; min-width: 0; height: 100%; padding: 24px; overflow: hidden;
  background: #fff; border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.02);
}
.pop-card__titles { display: flex; flex-direction: column; gap: 4px; }
.pop-card__title {
  margin: 0; font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-darker);
}
.pop-card__subtitle {
  margin: 0; font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter);
}
.pop-card__divider { width: 100%; margin: 0; border: none; border-top: 1px solid #e5e7eb; }
.pop-card__rows { display: flex; flex-direction: column; gap: 4px; width: 100%; }
.pop-card__row-divider { width: 100%; margin: 0; border: none; border-top: 1px solid #e5e7eb; }
.pop-row {
  display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 5px 0; border: none; background: none; cursor: pointer; text-align: left;
}
.pop-row:hover .pop-row__job { color: var(--color-brand-primary); }
.pop-row__rank {
  width: 24px; flex-shrink: 0;
  font-family: var(--font-heading); font-weight: 400; font-size: 13px; color: #6b7280;
}
.pop-row__info { display: flex; flex-direction: column; gap: 4px; width: 124px; flex-shrink: 0; }
.pop-row__job {
  font-family: var(--font-heading); font-weight: 500; font-size: 14px; color: #000;
}
.pop-row__date {
  font-family: var(--font-heading); font-weight: 400; font-size: 12px; color: #6b7280; white-space: nowrap;
}
.pop-row__track {
  position: relative; flex: 1; min-width: 0; height: 8px;
  background: rgba(0, 82, 255, 0.1); border-radius: 99px; overflow: hidden;
}
.pop-row__fill {
  position: absolute; left: 0; top: 0; height: 8px;
  background: var(--color-brand-accent); border-radius: 99px; transition: width 0.3s ease;
}
.pop-row__right { display: flex; flex-direction: column; gap: 2px; align-items: flex-end; width: 95px; flex-shrink: 0; }
.pop-row__count {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--font-heading); font-weight: 700; font-size: 14px; color: var(--color-text-body);
}
.pop-row__close {
  font-family: var(--font-heading); font-weight: 400; font-size: 12px; color: #6b7280; white-space: nowrap;
}
.pop-card__empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  flex: 1; padding: 24px 0;
}
.pop-card__empty p {
  margin: 0; font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter);
}
</style>
