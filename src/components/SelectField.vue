<script setup>
/** SelectField — dropdown design-system (input + chevron, Figma "select"). */
import chevron from '../assets/icon-chevron-down.svg'

defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  placeholder: { type: String, default: 'Pilih' },
  required: { type: Boolean, default: false },
  options: { type: Array, default: () => [] },   // [{value,label}] atau string[]
  name: { type: String, default: '' },
  error: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])
const norm = o => (typeof o === 'string' ? { value: o, label: o } : o)
defineExpose({})
</script>

<template>
  <div class="select-field">
    <div class="select-field__label-row">
      <label class="select-field__label" :for="name">{{ label }}</label>
      <span v-if="required" class="select-field__asterisk">*</span>
    </div>
    <div class="select-field__wrap" :class="{ 'select-field__wrap--error': error }">
      <select
        :id="name" :name="name" class="select-field__select"
        :class="{ 'select-field__select--placeholder': !modelValue }"
        :value="modelValue"
        @change="emit('update:modelValue', $event.target.value)"
      >
        <option value="" disabled>{{ placeholder }}</option>
        <option v-for="o in options.map(norm)" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
      <img class="select-field__chevron" :src="chevron" alt="" width="10" height="6" />
    </div>
    <p v-if="error" class="select-field__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.select-field { display: flex; flex-direction: column; gap: 8px; width: 100%; min-width: 0; }
.select-field__label-row { display: flex; align-items: center; gap: 4px; }
.select-field__label {
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-default);
}
.select-field__asterisk {
  font-family: 'Open Sans', sans-serif; font-weight: 600;
  font-size: 10px; line-height: 14px; color: var(--color-text-danger);
}
.select-field__wrap {
  position: relative; display: flex; align-items: center;
  height: 40px; width: 100%;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-default);
  border-radius: var(--radius-input);
}
.select-field__wrap:focus-within { border-color: var(--color-brand-primary); }
.select-field__wrap--error { border-color: var(--color-feedback-danger); }
.select-field__select {
  appearance: none; -webkit-appearance: none;
  width: 100%; height: 100%; padding: 0 36px 0 12px;
  border: none; outline: none; background: transparent; cursor: pointer;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.select-field__select--placeholder { color: var(--color-text-lightest); }
.select-field__chevron { position: absolute; right: 12px; pointer-events: none; }
.select-field__error {
  margin: 0;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 12px; line-height: 18px; color: var(--color-text-danger);
}
</style>
