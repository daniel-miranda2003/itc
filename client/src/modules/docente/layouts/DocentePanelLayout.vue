<script setup lang="ts">
import { RouterView, useRouter, useRoute } from "vue-router";
import { ref, computed, onMounted } from "vue";
import { useDark, useToggle, useFullscreen } from "@vueuse/core";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { authService } from "@/modules/auth/services/authService";
import Menu from "primevue/menu";
import BreadcrumbBar from "@/shared/components/BreadcrumbBar.vue";
import {
  Moon,
  Sun,
  Maximize,
  Minimize,
  Menu as MenuIcon,
  X,
} from "lucide-vue-next";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const currentUser = computed(() => authStore.currentUser);
const appTitle = import.meta.env.VITE_APP_NAME || "ITC";
const isDark = useDark();
const toggleDark = useToggle(isDark);
const { toggle: toggleFullscreen, isFullscreen } = useFullscreen();

const mobileMenuOpen = ref(false);
const navItems = [
  { label: "Inicio", to: "/docente/inicio" },
  { label: "Cursos", to: "/docente/cursos" },
  { label: "Horarios", to: "/docente/horario" },
  { label: "Asistencias", to: "/docente/asistencias" },
  { label: "Calificaciones", to: "/docente/calificaciones" },
];
const profileMenu = ref();
const profileItems = ref([
  {
    label: "Perfil",
    icon: "pi pi-user",
    command: () => router.push("/docente/perfil"),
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
      class="h-16 bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-[#222] flex items-center justify-between px-6 z-20"
    >
      <div class="flex items-center gap-8">
        <div class="flex items-center gap-3">
          <img
            src="/images/logos/logo-dark-itc.webp"
            :alt="appTitle"
            class="h-8 w-auto dark:hidden"
          />
          <img
            src="/images/logos/logo-light-itc.webp"
            :alt="appTitle"
            class="h-8 w-auto hidden dark:block"
          />
          <div class="h-6 w-px bg-gray-200 dark:bg-[#333]"></div>
          <span
            class="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500"
            >Docente</span
          >
        </div>
        <nav class="hidden lg:flex items-center gap-1">
          <router-link
            v-for="nav in navItems"
            :key="nav.to"
            :to="nav.to"
            class="relative px-3 py-5 text-[13px] font-bold uppercase tracking-wide transition-colors"
            :class="
              route.path.startsWith(nav.to)
                ? 'text-gray-900 dark:text-white'
                : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            "
          >
            {{ nav.label }}
            <span
              v-if="route.path.startsWith(nav.to)"
              class="absolute bottom-0 left-3 right-3 h-0.5 bg-[var(--p-primary-700)] dark:bg-[var(--p-primary-400)] rounded-full"
            />
          </router-link>
        </nav>
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="lg:hidden w-9 h-9 rounded-lg border border-gray-200 dark:border-[#333] flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
          title="Menú"
        >
          <MenuIcon v-if="!mobileMenuOpen" class="w-4 h-4" />
          <X v-else class="w-4 h-4" />
        </button>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="toggleFullscreen()"
          class="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#222] transition-colors"
          title="Pantalla completa"
        >
          <Maximize v-if="!isFullscreen" class="w-4 h-4" />
          <Minimize v-else class="w-4 h-4" />
        </button>

        <button
          @click="toggleDark()"
          class="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#222] transition-colors"
          title="Cambiar tema"
        >
          <Moon v-if="!isDark" class="w-4 h-4" />
          <Sun v-else class="w-4 h-4" />
        </button>

        <div class="h-6 w-px bg-gray-200 dark:bg-[#333] mx-1"></div>

        <div
          @click="toggleProfileMenu"
          class="flex items-center gap-3 pl-1 cursor-pointer group"
        >
          <div class="flex-col items-end hidden sm:flex">
            <span
              class="text-[13px] font-bold text-gray-900 dark:text-white leading-tight"
            >
              {{ currentUser?.nombreUsuario || "Docente" }}
            </span>
            <span
              class="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Docente
            </span>
          </div>
          <div
            class="w-9 h-9 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 flex items-center justify-center font-bold text-xs ring-1 ring-gray-200 dark:ring-[#333] group-hover:ring-gray-300 transition-all"
          >
            {{ currentUser?.nombreUsuario?.charAt(0).toUpperCase() || "D" }}
          </div>
        </div>
        <Menu
          ref="profileMenu"
          :model="profileItems"
          :popup="true"
          class="!rounded-xl !shadow-xl !border !border-gray-100 dark:!border-[#2a2a2a] !p-1.5 !bg-white dark:!bg-[#1a1a1a]"
        />
      </div>
    </header>
    <transition name="mobile-nav">
      <div
        v-if="mobileMenuOpen"
        class="lg:hidden bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-[#222] px-6 py-3 flex flex-col gap-1 shadow-lg"
      >
        <router-link
          v-for="nav in navItems"
          :key="nav.to"
          :to="nav.to"
          @click="mobileMenuOpen = false"
          class="px-3 py-2.5 text-[13px] font-bold uppercase tracking-wide rounded-lg transition-colors"
          :class="
            route.path.startsWith(nav.to)
              ? 'text-gray-900 dark:text-white bg-gray-100 dark:bg-[#222]'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          "
        >
          {{ nav.label }}
        </router-link>
      </div>
    </transition>
    <div class="px-6 pt-2 pb-1">
      <BreadcrumbBar />
    </div>
    <main class="flex-1 overflow-y-auto">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.mobile-nav-enter-active,
.mobile-nav-leave-active {
  transition: all 0.25s ease;
  overflow: hidden;
}
.mobile-nav-enter-from,
.mobile-nav-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}
.mobile-nav-enter-to,
.mobile-nav-leave-from {
  max-height: 400px;
  opacity: 1;
}
</style>
