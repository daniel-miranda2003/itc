<script setup lang="ts">
import { Lock } from "lucide-vue-next";
</script>

<template>
  <div
    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/30"
  >
    <Lock class="w-3 h-3 text-amber-500 dark:text-amber-400" />
    <span
      class="text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider"
      >Solo lectura</span
    >
  </div>
</template>
