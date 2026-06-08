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
  { label: "Inicio", to: "/docente-panel/inicio" },
  { label: "Cursos", to: "/docente-panel/cursos" },
  { label: "Horarios", to: "/docente-panel/horario" },
  { label: "Asistencias", to: "/docente-panel/asistencias" },
  { label: "Calificaciones", to: "/docente-panel/calificaciones" },
];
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
        <nav class="hidden lg:flex items-center gap-1 ml-8">
          <router-link
            v-for="nav in navItems"
            :key="nav.to"
            :to="nav.to"
            class="px-3.5 py-2 text-sm font-semibold rounded-lg transition-all duration-200"
            :class="
              route.path.startsWith(nav.to)
                ? 'bg-[var(--p-primary-700)]/10 text-[var(--p-primary-700)] dark:bg-[var(--p-primary-700)]/20 dark:text-[var(--p-primary-400)]'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#222]'
            "
          >
            {{ nav.label }}
          </router-link>
        </nav>
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="lg:hidden w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#222] flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm ml-4"
          title="Menú"
        >
          <MenuIcon v-if="!mobileMenuOpen" class="w-5 h-5" />
          <X v-else class="w-5 h-5" />
        </button>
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
              {{ currentUser?.nombreUsuario?.charAt(0).toUpperCase() || "D" }}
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
          class="px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200"
          :class="
            route.path.startsWith(nav.to)
              ? 'bg-[var(--p-primary-700)]/10 text-[var(--p-primary-700)] dark:bg-[var(--p-primary-700)]/20 dark:text-[var(--p-primary-400)]'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#222]'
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
