<script setup>
/**
 * StatCard (Figma 72:894 dst).
 * Note Figma: kartu bisa diklik → navigasi (mis. Lowongan Aktif → page Lowongan
 * filter "Diterbitkan"; Total Pelamar → list kandidat). Emit 'click' utk itu.
 * Empty state: nilai 0 → warna abu (#777980), bukan biru.
 */
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  sub: { type: String, default: '' },
  empty: { type: Boolean, default: false },
})
const emit = defineEmits(['click'])
</script>

<template>
  <button type="button" class="stat-card" @click="emit('click')">
    <p class="stat-card__label">{{ label }}</p>
    <div class="stat-card__body">
      <p class="stat-card__value" :class="{ 'stat-card__value--empty': empty }">{{ value }}</p>
      <p v-if="sub" class="stat-card__sub">{{ sub }}</p>
    </div>
  </button>
</template>

<style scoped>
.stat-card {
  display: flex; flex-direction: column; gap: 12px; align-items: flex-start;
  flex: 1; min-width: 0; padding: 24px; text-align: left; cursor: pointer;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-lighter); border-radius: 16px;
  filter: drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.02));
}
.stat-card:hover { border-color: var(--color-brand-primary); }
.stat-card__label {
  margin: 0;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 14px; line-height: 20px; color: var(--color-text-lighter); white-space: nowrap;
}
.stat-card__body { display: flex; flex-direction: column; }
.stat-card__value {
  margin: 0;
  font-family: var(--font-heading); font-weight: 700;
  font-size: 21px; line-height: 26px; color: var(--color-brand-primary);
}
.stat-card__value--empty { color: var(--color-text-lighter); }
.stat-card__sub {
  margin: 0;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-lighter);
}
</style>
