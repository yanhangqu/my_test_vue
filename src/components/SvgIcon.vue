<template>
  <svg aria-hidden="true" :width="size" :height="size">
    <use :xlink:href="`#icon-${name}`" />
  </svg>
</template>
<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: [String, Number], default: 16 }
})
</script>
<style scoped>
svg {
  display: inline-block;
  vertical-align: middle;
  fill: currentColor;
}
</style>
