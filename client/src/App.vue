<script setup lang="ts">
import { RouterView } from "vue-router";
import Toast from "primevue/toast";
import { useDark } from "@vueuse/core";
import { useRouter } from "vue-router";
import { onMounted, onUnmounted } from "vue";
import { useToast } from "primevue/usetoast";

useDark();

const router = useRouter();
const toast = useToast();

const handleSessionExpired = () => {
  toast.add({
    severity: "warn",
    summary: "Sesión expirada",
    detail: "Su sesión ha expirado. Redirigiendo al login...",
    life: 3000,
  });
  setTimeout(() => {
    router.push("/login");
  }, 3000);
};

onMounted(() => {
  window.addEventListener("auth:session-expired", handleSessionExpired);
});

onUnmounted(() => {
  window.removeEventListener("auth:session-expired", handleSessionExpired);
});
</script>

<template>
  <Toast position="bottom-right" />
  <RouterView />
</template>
