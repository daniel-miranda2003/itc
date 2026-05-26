<script setup lang="ts">
import { RouterView, useRouter } from "vue-router";
import { ref, computed, onMounted } from "vue";
import { useDark, useToggle, useFullscreen } from "@vueuse/core";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { authService } from "@/modules/auth/services/authService";
import Menu from "primevue/menu";
import {
  Moon,
  Sun,
  Maximize,
  Minimize,
} from "lucide-vue-next";

const router = useRouter();
const authStore = useAuthStore();
const currentUser = computed(() => authStore.currentUser);
const appTitle = import.meta.env.VITE_APP_NAME || "ITC";
const isDark = useDark();
const toggleDark = useToggle(isDark);
const { toggle: toggleFullscreen, isFullscreen } = useFullscreen();

const profileMenu = ref();
const profileItems = ref([
  {
    label: "Mi Perfil",
    icon: "pi pi-user",
    command: () => router.push("/docente-panel/perfil"),
  },
  {
    label: "Cerrar Sesión",
    icon: "pi pi-sign-out",
    command: () => handleLogout(),
  },
]);

const toggleProfileMenu = (event: any) => {
  profileMenu.value.toggle(event);
};

const handleLogout = async () => {
  await authService.logout();
  authStore.logout();
  router.push("/login");
};

onMounted(() => {
  if (!authStore.isAuthenticated) {
    authStore.fetchProfile();
  }
});
</script>

<template>
  <div
    class="min-h-screen bg-gray-50 dark:bg-[#0f0f0f] flex flex-col transition-colors duration-500"
  >
    <header
      class="h-20 bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-[#222] flex items-center justify-between px-8 z-20"
    >
      <div class="flex items-center gap-3">
        <div class="flex flex-col items-center">
          <img
            src="/images/logos/logo-dark-itc.webp"
            :alt="appTitle"
            class="h-10 w-auto dark:hidden"
          />
          <img
            src="/images/logos/logo-light-itc.webp"
            :alt="appTitle"
            class="h-10 w-auto hidden dark:block"
          />
        </div>
        <span class="font-bold text-lg text-gray-900 dark:text-white hidden sm:inline">
          {{ appTitle }}
        </span>
      </div>
      <div class="flex items-center gap-4">
        <button
          @click="toggleFullscreen()"
          class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm"
          title="Pantalla completa"
        >
          <Maximize v-if="!isFullscreen" class="w-5 h-5" />
          <Minimize v-else class="w-5 h-5" />
        </button>

        <button
          @click="toggleDark()"
          class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm"
          title="Cambiar tema"
        >
          <Moon v-if="!isDark" class="w-5 h-5" />
          <Sun v-else class="w-5 h-5" />
        </button>

        <div class="h-8 w-px bg-gray-200 dark:border-[#333]"></div>

        <div
          @click="toggleProfileMenu"
          class="flex items-center gap-3 pl-2 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div class="flex flex-col items-end hidden sm:flex">
            <span
              class="text-sm font-black text-gray-900 dark:text-white leading-none mb-1 uppercase tracking-tighter"
            >
              {{ currentUser?.nombreUsuario || "Docente" }}
            </span>
            <span
              class="text-[10px] font-bold text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)] uppercase tracking-tighter"
            >
              Docente
            </span>
          </div>
          <div class="relative">
            <div
              class="w-10 h-10 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-black text-sm shadow-xl ring-4 ring-gray-100 dark:ring-[#222]"
            >
              {{
                currentUser?.nombreUsuario?.charAt(0).toUpperCase() || "D"
              }}
            </div>
            <div
              class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-primary-500 border-2 border-white dark:border-[#161616] rounded-full"
            ></div>
          </div>
        </div>
        <Menu
          ref="profileMenu"
          :model="profileItems"
          :popup="true"
          class="!rounded-2xl !shadow-2xl !border-none !p-2 !bg-white dark:!bg-[#1a1a1a]"
        />
      </div>
    </header>
    <main class="flex-1 overflow-y-auto">
      <RouterView />
    </main>
  </div>
</template>
