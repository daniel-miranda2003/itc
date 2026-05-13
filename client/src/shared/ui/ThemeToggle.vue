<script setup lang="ts">
import Button from "primevue/button";
import { MoonStar, SunMedium } from "lucide-vue-next";
import { useTheme } from "@/core/theme/useTheme";

const { isDark, toggleTheme } = useTheme();
</script>

<template>
  <Button
    rounded
    text
    severity="secondary"
    aria-label="Cambiar tema"
    class="!border !border-slate-300 dark:!border-slate-700"
    @click="toggleTheme"
  >
    <template #icon>
      <MoonStar v-if="!isDark" :size="18" />
      <SunMedium v-else :size="18" />
    </template>
  </Button>
</template>
