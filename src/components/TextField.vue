<script setup>
/**
 * TextField — komponen input design-system Figma (Text Field).
 * Mendukung: label + required, prefix (+62), trailing icon, toggle password,
 * state error (border merah + pesan — sesuai varian "form-container (error)").
 */
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  type: { type: String, default: 'text' },      // text | email | password | tel | url
  prefix: { type: String, default: '' },
  trailingIcon: { type: String, default: '' },
  name: { type: String, default: '' },
  error: { type: String, default: '' },         // pesan error (kosong = tidak error)
  optionalHint: { type: String, default: '' },  // mis. "(opsional)"
  maxLength: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue', 'blur'])

const showPassword = ref(false)
const isPassword = computed(() => props.type === 'password')
const inputType = computed(() => (isPassword.value && showPassword.value ? 'text' : props.type))
</script>

<template>
  <div class="text-field">
    <div class="text-field__label-row">
      <label class="text-field__label" :for="name">{{ label }}</label>
      <span v-if="required" class="text-field__asterisk">*</span>
      <span v-if="optionalHint" class="text-field__optional">{{ optionalHint }}</span>
    </div>
    <div class="text-field__input-wrap" :class="{ 'text-field__input-wrap--error': error }">
      <span v-if="prefix" class="text-field__prefix">{{ prefix }}</span>
      <input
        :id="name" :name="name" :type="inputType"
        class="text-field__input" :placeholder="placeholder" :value="modelValue"
        :maxlength="maxLength || undefined"
        @input="emit('update:modelValue', $event.target.value)"
        @blur="emit('blur')"
      />
      <button
        v-if="isPassword" type="button" class="text-field__trailing"
        :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
        @click="showPassword = !showPassword"
      >
        <img :src="trailingIcon" alt="" width="16" height="16" />
      </button>
      <span v-else-if="trailingIcon" class="text-field__trailing">
        <img :src="trailingIcon" alt="" width="16" height="16" />
      </span>
    </div>
    <p v-if="error" class="text-field__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.text-field { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.text-field__label-row { display: flex; align-items: center; gap: 0; }
.text-field__label {
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-default);
}
.text-field__asterisk {
  font-family: 'Open Sans', sans-serif; font-weight: 600;
  font-size: 10px; line-height: 14px; color: var(--color-text-danger);
}
.text-field__optional {
  margin-left: 6px;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: #9b9ca1;
}
.text-field__input-wrap {
  display: flex; align-items: center; gap: 8px;
  height: 40px; width: 100%; padding: 0 12px;
  background: var(--color-bg-default);
  border: 1px solid var(--color-stroke-default);
  border-radius: var(--radius-input); overflow: hidden;
}
.text-field__input-wrap:focus-within { border-color: var(--color-brand-primary); }
.text-field__input-wrap--error,
.text-field__input-wrap--error:focus-within { border-color: var(--color-feedback-danger); }
.text-field__prefix {
  font-family: var(--font-heading); font-weight: 500;
  font-size: 12px; line-height: 16px; color: var(--color-text-darker); flex-shrink: 0;
}
.text-field__input {
  flex: 1; min-width: 0; border: none; outline: none; background: transparent;
  font-family: var(--font-heading); font-weight: 400;
  font-size: 12px; line-height: 16px; color: var(--color-text-darker);
}
.text-field__input::placeholder { color: var(--color-text-lightest); }
.text-field__trailing {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 16px; height: 16px; padding: 0; border: none; background: none; cursor: pointer;
}
.text-field__trailing img { display: block; }
.text-field__error {
  margin: 0;
  font-family: 'Open Sans', sans-serif; font-weight: 400;
  font-size: 12px; line-height: 18px; color: var(--color-text-danger);
}
</style>
