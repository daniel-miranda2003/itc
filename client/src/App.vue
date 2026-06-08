<script setup lang="ts">
import { RouterView } from "vue-router";
import Toast from "primevue/toast";
import { useDark } from "@vueuse/core";
import { useRouter } from "vue-router";
import { onMounted, onUnmounted, ref } from "vue";
import { useToast } from "primevue/usetoast";

useDark();

const router = useRouter();
const toast = useToast();
const isNavigating = ref(false);

router.beforeEach(() => {
  isNavigating.value = true;
});

router.afterEach(() => {
  setTimeout(() => {
    isNavigating.value = false;
  }, 320);
});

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
  <!-- Navigation progress bar -->
  <Transition name="progress">
    <div v-if="isNavigating" class="nav-progress-bar"></div>
  </Transition>
  <RouterView />
</template>

<style>
.nav-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  width: 100%;
  z-index: 9999;
  background: linear-gradient(
    90deg,
    var(--p-primary-600),
    var(--p-primary-400),
    var(--p-primary-300)
  );
  background-size: 200% 100%;
  animation: progressSlide 0.35s ease-out forwards, shimmer 0.8s linear infinite;
  transform-origin: left;
}

@keyframes progressSlide {
  from {
    transform: scaleX(0);
    opacity: 1;
  }
  to {
    transform: scaleX(1);
    opacity: 1;
  }
}

@keyframes shimmer {
  0% { background-position: 200% center; }
  100% { background-position: -200% center; }
}

.progress-enter-active {
  transition: opacity 0.1s ease;
}
.progress-leave-active {
  transition: opacity 0.3s ease 0.1s;
}
.progress-enter-from,
.progress-leave-to {
  opacity: 0;
}
</style>
