<script setup lang="ts">
defineProps<{
  rules: { key: string; label: string; valid: boolean }[];
}>();
</script>

<template>
  <ul class="space-y-1 mt-2">
    <li
      v-for="rule in rules"
      :key="rule.key"
      class="flex items-center gap-1.5 text-xs transition-colors duration-150"
      :class="rule.valid ? 'text-green-600' : 'text-gray-400'"
    >
      <span v-if="rule.valid" class="text-green-500 text-sm">&#10003;</span>
      <span v-else class="text-gray-300 text-sm">&#9679;</span>
      {{ rule.label }}
    </li>
  </ul>
</template>
