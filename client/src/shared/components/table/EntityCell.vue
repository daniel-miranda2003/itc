<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  initial?: string;
  title?: string;
  subtitles?: string[];
  rowIndex?: number;
}>();

const safeInitial = computed(() => props.initial ?? "?");
const safeTitle = computed(() => props.title ?? "Sin título");

const avatarClass = computed(() => {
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
      {{ safeInitial.charAt(0).toUpperCase() }}
    </div>
    <div class="table-entity-cell__text">
      <div class="table-entity-name">{{ safeTitle }}</div>
      <template v-for="(line, idx) in subtitles || []" :key="idx">
        <div v-if="line" class="table-entity-sub">{{ line }}</div>
      </template>
    </div>
  </div>
</template>
