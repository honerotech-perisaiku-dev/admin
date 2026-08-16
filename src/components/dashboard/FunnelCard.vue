<script setup>
/**
 * FunnelCard — Status Kandidat (Figma 72:914 / empty 53:451).
 * Note Figma: klik → masuk ke kandidat page.
 * Tinggi bar proporsional terhadap count terbesar (maks 180px); Ditolak selalu merah.
 */
import { computed } from 'vue'
import usersBlue from '../../assets/icon-users-blue.svg'
import usersRed from '../../assets/icon-users-red.svg'
import usersGray from '../../assets/icon-users-gray.svg'

const props = defineProps({
  // [{ label, count }] — urutan: Melamar, Penyaringan, Wawancara, Ditawarkan, Diterima, Ditolak
  stages: { type: Array, required: true },
})
const emit = defineEmits(['more', 'click'])

const BAR_COLORS = ['#0052ff', '#4e86ff', '#85acff', '#bbd1ff', '#e6efff']
const MAX_H = 180
const maxCount = computed(() => Math.max(...props.stages.map(s => s.count), 1))
const isEmpty = computed(() => props.stages.every(s => s.count === 0))

function barStyle(s, i) {
  if (isEmpty.value) return { height: '3px', background: 'var(--color-bg-surface2)' }
  const h = Math.max(Math.round((s.count / maxCount.value) * MAX_H), s.count > 0 ? 24 : 3)
  const color = s.label === 'Ditolak' ? 'var(--color-feedback-danger)' : BAR_COLORS[Math.min(i, BAR_COLORS.length - 1)]
  return { height: h + 'px', background: s.count > 0 ? color : 'var(--color-bg-surface2)' }
}
function countIcon(s) {
  if (isEmpty.value) return usersGray
  return s.label === 'Ditolak' ? usersRed : usersBlue
}
</script>

<template>
  <section class="funnel-card" @click="emit('click')">
    <div class="funnel-card__header">
      <div class="funnel-card__titles">
        <h3 class="funnel-card__title">Status Kandidat</h3>
        <p class="funnel-card__subtitle">Kondisi terkini, semua lowongan</p>
      </div>
      <a class="funnel-card__link" href="#" @click.prevent.stop="emit('more')">Lihat lebih lengkap</a>
    </div>
    <hr class="funnel-card__divider" />
    <div class="funnel-card__chart">
      <div v-for="(s, i) in stages" :key="s.label" class="funnel-col">
        <div class="funnel-col__count" :class="{ 'funnel-col__count--danger': !isEmpty && s.label === 'Ditolak', 'funnel-col__count--empty': isEmpty }">
          <img :src="countIcon(s)" alt="" width="10" height="10" />
          <span>{{ s.count }}</span>
        </div>
        <div class="funnel-col__bar" :style="barStyle(s, i)"></div>
        <span class="funnel-col__label">{{ s.label }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.funnel-card {
  display: flex; flex-direction: column; gap: 24px;
  flex: 1; min-width: 0; height: 100%; padding: 24px; cursor: pointer;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.funnel-card__header { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.funnel-card__titles { display: flex; flex-direction: column; gap: 4px; }
.funnel-card__title {
  margin: 0;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-darker);
}
.funnel-card__subtitle {
  margin: 0;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter);
}
.funnel-card__link {
  font-family: var(--font-ui); font-weight: 600;
  font-size: 14px; color: var(--color-brand-primary); text-decoration: none; white-space: nowrap;
}
.funnel-card__link:hover { text-decoration: underline; }
.funnel-card__divider { width: 100%; margin: 0; border: none; border-top: 1px solid #e5e7eb; }
.funnel-card__chart {
  display: flex; align-items: flex-end; justify-content: space-between;
  flex: 1; min-height: 0; width: 100%;
}
.funnel-col { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 80px; }
.funnel-col__count {
  display: flex; align-items: center; gap: 5px;
  font-family: var(--font-heading); font-weight: 500;
  font-size: 12px; line-height: 16px; color: var(--color-brand-primary);
}
.funnel-col__count--danger { color: var(--color-feedback-danger); }
.funnel-col__count--empty { color: var(--color-text-lighter); }
.funnel-col__bar { width: 48px; border-radius: 6px 6px 0 0; transition: height 0.3s ease; }
.funnel-col__label {
  font-family: var(--font-ui); font-weight: 400;
  font-size: 12px; color: #64748b; white-space: nowrap;
}
</style>
