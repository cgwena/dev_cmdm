<script setup>
import { ref, computed } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

const model = defineModel()

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'text',
  },
  placeholder: {
    type: String,
    default: '',
  },
  required: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
})

const showPassword = ref(false)

const currentType = computed(() => {
  if (props.type === 'password') {
    return showPassword.value ? 'text' : 'password'
  }
  return props.type
})
</script>

<template>
  <div class="form-group">
    <label v-if="label" :for="id" class="form-label">
      {{ label }} <span v-if="required" class="form-required">*</span>
    </label>

    <div class="input-wrapper">
      <input
        :id="id"
        v-model="model"
        :type="currentType"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${id}-error` : undefined"
        :class="['form-input', { 'has-icon': type === 'password', 'is-invalid': error }]"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="input-eye-btn"
        :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        @click="showPassword = !showPassword"
      >
        <EyeOff v-if="showPassword" :size="18" />
        <Eye v-else :size="18" />
      </button>
    </div>

    <p v-if="error" :id="`${id}-error`" class="form-error" role="alert">{{ error }}</p>
  </div>
</template>
