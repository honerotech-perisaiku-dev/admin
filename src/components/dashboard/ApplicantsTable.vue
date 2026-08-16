<script setup>
/**
 * ApplicantsTable — Pelamar Terbaru (Figma 117:3276 / empty 53:497).
 * Note Figma: sumber = kandidat terbaru LINTAS semua lowongan; sort desc
 * tanggal_melamar; LIMIT 10 (scrollable); TANPA filter status (Ditolak pun tampil);
 * klik baris → detail kandidat di Pipeline.
 */
import inbox from '../../assets/icon-inbox.svg'

defineProps({
  // [{ name, avatar, role, date, status }]
  rows: { type: Array, default: () => [] },
})
const emit = defineEmits(['open', 'all'])

const BADGE = {
  Melamar: { bg: '#ebf2ff', fg: '#0044d2' },
  Penyaringan: { bg: '#dbeafe', fg: '#1e40af' },
  Wawancara: { bg: '#fef3c7', fg: '#92400e' },
  Ditawarkan: { bg: '#d1fae5', fg: '#065f46' },
  Diterima: { bg: '#d1fae5', fg: '#065f46' },
  Ditolak: { bg: '#fee2e2', fg: '#991b1b' },
}
const badge = s => BADGE[s] || { bg: '#f6f4f4', fg: '#4c4f59' }
</script>

<template>
  <section class="app-table">
    <div class="app-table__header">
      <h3 class="app-table__title">Pelamar Terbaru</h3>
      <a class="app-table__link" href="#" @click.prevent="emit('all')">Lihat Semua</a>
    </div>
    <div class="app-table__body">
      <div class="app-table__head-row">
        <span class="col-name">NAMA KANDIDAT</span>
        <span class="col-role">PERAN YANG DILAMAR</span>
        <span class="col-date">TANGGAL MELAMAR</span>
        <span class="col-status">STATUS</span>
      </div>

      <div v-if="rows.length" class="app-table__scroll">
        <button v-for="r in rows.slice(0, 10)" :key="r.name + r.date" type="button" class="app-table__row" @click="emit('open', r)">
          <span class="col-name app-table__cand">
            <img class="app-table__avatar" :src="r.avatar" :alt="r.name" width="40" height="40" />
            <span class="app-table__cand-name">{{ r.name }}</span>
          </span>
          <span class="col-role app-table__cell">{{ r.role }}</span>
          <span class="col-date app-table__cell">{{ r.date }}</span>
          <span class="col-status">
            <span class="app-table__badge" :style="{ background: badge(r.status).bg, color: badge(r.status).fg }">{{ r.status }}</span>
          </span>
        </button>
      </div>

      <div v-else class="app-table__empty">
        <img :src="inbox" alt="" width="32" height="32" />
        <p>Belum ada pelamar</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.app-table {
  display: flex; flex-direction: column; gap: 24px;
  width: 716px; flex-shrink: 0; padding: 24px;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.app-table__header { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.app-table__title {
  margin: 0; font-family: var(--font-heading); font-weight: 700;
  font-size: 16px; line-height: 24px; color: var(--color-text-body);
}
.app-table__link {
  font-family: var(--font-ui); font-weight: 600;
  font-size: 14px; color: var(--color-brand-primary); text-decoration: none;
}
.app-table__link:hover { text-decoration: underline; }
.app-table__body { display: flex; flex-direction: column; width: 100%; }
.app-table__head-row {
  display: flex; width: 100%; padding: 12px 0;
  border-bottom: 1px solid var(--color-stroke-lighter);
  font-family: var(--font-heading); font-weight: 700;
  font-size: 12px; line-height: 16px; color: #4c4f59;
}
.col-name { width: 177px; flex-shrink: 0; }
.col-role { flex: 1; min-width: 0; }
.col-date { width: 150px; flex-shrink: 0; }
.col-status { width: 150px; flex-shrink: 0; }
.app-table__scroll { max-height: 384px; overflow-y: auto; } /* limit 10 baris, scrollable */
.app-table__row {
  display: flex; align-items: center; width: 100%; padding: 16px 0;
  border: none; border-bottom: 1px solid var(--color-stroke-lighter);
  background: none; cursor: pointer; text-align: left;
}
.app-table__row:hover { background: #fafbfc; }
.app-table__cand { display: flex; align-items: center; gap: 12px; }
.app-table__avatar { border-radius: 8px; object-fit: cover; }
.app-table__cand-name {
  font-family: var(--font-heading); font-weight: 600;
  font-size: 14px; line-height: 20px; color: var(--color-text-darker); white-space: nowrap;
}
.app-table__cell {
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-darker);
}
.app-table__badge {
  display: inline-block; padding: 4px 8px; border-radius: 99px;
  font-family: var(--font-heading); font-weight: 600; font-size: 11px; white-space: nowrap;
}
.app-table__empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  padding: 24px 0;
}
.app-table__empty p {
  margin: 0; font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter);
}
</style>
