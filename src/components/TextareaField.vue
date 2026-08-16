<script setup>
/** TextareaField — textarea design-system (Figma "textarea") + optional counter. */
defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  optionalHint: { type: String, default: '' },
  height: { type: Number, default: 120 },
  maxLength: { type: Number, default: 0 },      // >0 → tampilkan counter "n / max"
  name: { type: String, default: '' },
  error: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="ta-field">
    <div class="ta-field__label-row">
      <label class="ta-field__label" :for="name">{{ label }}</label>
      <span v-if="required" class="ta-field__asterisk">*</span>
      <span v-if="optionalHint" class="ta-field__optional">{{ optionalHint }}</span>
    </div>
    <textarea
      :id="name" :name="name" class="ta-field__textarea"
      :class="{ 'ta-field__textarea--error': error }"
      :style="{ height: height + 'px' }"
      :maxlength="maxLength || undefined"
      :placeholder="placeholder" :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)"
    ></textarea>
    <div v-if="maxLength || error" class="ta-field__assertive">
      <p v-if="error" class="ta-field__error">{{ error }}</p>
      <span v-if="maxLength" class="ta-field__counter">{{ modelValue.length }} / {{ maxLength }}</span>
    </div>
  </div>
</template>

<style scoped>
.ta-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.ta-field__label-row { display: flex; align-items: center; }
.ta-field__label {
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-default);
}
.ta-field__asterisk {
  font-family: 'Open Sans', sans-serif; font-weight: 600;
  font-size: 10px; line-height: 14px; color: var(--color-text-danger);
}
.ta-field__optional {
  margin-left: 6px;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: #9b9ca1;
}
.ta-field__textarea {
  width: 100%; padding: 12px; resize: none; outline: none;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-default);
  border-radius: var(--radius-input);
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.ta-field__textarea:focus { border-color: var(--color-brand-primary); }
.ta-field__textarea--error { border-color: var(--color-feedback-danger); }
.ta-field__textarea::placeholder { color: var(--color-text-lightest); }
.ta-field__assertive { display: flex; align-items: flex-start; gap: 4px; width: 100%; }
.ta-field__error {
  margin: 0; flex: 1;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 12px; line-height: 18px; color: var(--color-text-danger);
}
.ta-field__counter {
  margin-left: auto;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 10px; line-height: 16px; color: var(--color-text-lighter); text-align: right;
}
</style>
