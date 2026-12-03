<script setup>
defineProps({
    variant: {
        type: String,
        default: 'primary',
    },
    type: {
        type: String,
        default: 'button',
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    fullWidth: {
        type: Boolean,
        default: false,
    },
})
</script>

<template>
    <button :type="type" :disabled="disabled" :class="['btn', `btn-${variant}`, { 'btn-full': fullWidth }]">
        <slot />
    </button>
</template>