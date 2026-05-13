<script setup lang="ts">
import { computed } from "vue";
import { useAuthStore } from "@/modules/auth/stores/authStore";

const authStore = useAuthStore();
const user = computed(() => authStore.currentUser);
const loading = computed(() => authStore.isLoading);
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1
          class="text-3xl font-bold text-[#000000f2] dark:text-white tracking-tight"
        >
          Bienvenido al Sistema
        </h1>
        <p class="text-[#615d59] dark:text-[#a39e98] mt-1 text-lg">
          Panel de control principal
        </p>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center p-12">
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--p-primary-600)]"
      ></div>
    </div>

    <div
      v-else-if="user"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    ></div>
  </div>
</template>
