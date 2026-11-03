<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  initial?: string;
  title?: string;
  subtitles?: string[];
  rowIndex?: number;
  active?: boolean;
}>();

const safeInitial = computed(() => props.initial ?? "?");
const safeTitle = computed(() => props.title ?? "Sin título");

const avatarClass = computed(() => {
  if (props.active === true) {
    return 'bg-gradient-to-br from-emerald-400/20 to-teal-400/20 border border-emerald-300/40 dark:border-emerald-700/30 text-emerald-600 dark:text-emerald-400 !font-black';
  } else if (props.active === false) {
    return 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400 !font-black';
  }

  const i =
    typeof props.rowIndex === "number"
      ? props.rowIndex
      : safeInitial.value.charCodeAt(0) || 0;
  return `table-avatar--${Math.abs(i) % 3}`;
});
</script>

<template>
  <div class="table-entity-cell">
    <div class="table-avatar" :class="avatarClass">
      {{ safeInitial.substring(0, 2).toUpperCase() }}
    </div>
    <div class="table-entity-cell__text">
      <div class="table-entity-name">{{ safeTitle }}</div>
      <template v-for="(line, idx) in subtitles || []" :key="idx">
        <div v-if="line" class="table-entity-sub">{{ line }}</div>
      </template>
    </div>
  </div>
</template>
