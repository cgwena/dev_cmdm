<script setup>
defineProps({
  variant: {
    type: String,
    default: 'neutral', // 'success' | 'warning' | 'danger' | 'info' | 'boat' | 'neutral'
  },
})
</script>

<template>
  <span :class="['badge', `badge-${variant}`]">
    <slot />
  </span>
</template>