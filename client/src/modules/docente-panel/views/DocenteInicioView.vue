<script setup lang="ts">
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { computed } from "vue";
import { useRouter } from "vue-router";
import Card from "primevue/card";
import {
  BookOpen,
  Calendar,
  ClipboardList,
  GraduationCap,
  ChevronRight,
} from "lucide-vue-next";

const authStore = useAuthStore();
const router = useRouter();
const user = computed(() => authStore.currentUser);

const shortcuts = [
  {
    label: "Mis Cursos",
    description: "Gestiona tus paralelos y contenidos",
    icon: BookOpen,
    route: "/docente-panel/cursos",
    color: "from-primary-600 to-primary-700",
  },
  {
    label: "Mi Horario",
    description: "Consulta tu horario semanal",
    icon: Calendar,
    route: "/docente-panel/horario",
    color: "from-primary-500 to-primary-600",
  },
  {
    label: "Asistencias",
    description: "Toma y revisa asistencias",
    icon: ClipboardList,
    route: "/docente-panel/asistencias",
    color: "from-primary-700 to-primary-800",
  },
  {
    label: "Calificaciones",
    description: "Administra notas y actividades",
    icon: GraduationCap,
    route: "/docente-panel/calificaciones",
    color: "from-primary-400 to-primary-500",
  },
];

const navigateTo = (route: string) => {
  router.push(route);
};
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-6">
    <!-- Hero -->
    <div
      class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--p-primary-900)] to-[var(--p-primary-700)] dark:from-[var(--p-primary-800)] dark:to-[var(--p-primary-900)] p-8 lg:p-12"
    >
      <div
        class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"
      ></div>
      <div
        class="absolute bottom-0 left-1/4 w-48 h-48 bg-white/5 rounded-full translate-y-1/2"
      ></div>
      <div class="relative z-10">
        <div class="flex items-center gap-2 mb-2">
          <span
            class="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-white/20 text-white rounded-full"
          >
            Docente
          </span>
        </div>
        <h1 class="text-3xl lg:text-4xl font-black text-white mt-3">
          Bienvenido, {{ user?.nombreUsuario?.split(" ")[0] || "Docente" }}
        </h1>
        <p class="text-white/80 text-lg mt-2 max-w-2xl">
          Administra tus cursos, horarios, asistencias y calificaciones desde
          este panel de control.
        </p>
      </div>
    </div>

    <!-- Acceso rápido -->
    <div>
      <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">
        Acceso rápido
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          v-for="item in shortcuts"
          :key="item.label"
          @click="navigateTo(item.route)"
          class="group relative overflow-hidden rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-6 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <div
            class="w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4"
            :class="item.color"
          >
            <component :is="item.icon" class="w-6 h-6 text-white" />
          </div>
          <h3
            class="text-lg font-bold text-gray-900 dark:text-white group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors"
          >
            {{ item.label }}
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {{ item.description }}
          </p>
          <div
            class="mt-4 flex items-center gap-1 text-sm font-semibold text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)] opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <span>Ir</span>
            <ChevronRight class="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>

    <!-- Info del docente -->
    <div>
      <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6">
        Tu información
      </h2>
      <Card class="!shadow-sm !rounded-2xl !border-gray-200 dark:!border-[#222]">
        <template #content>
          <div class="flex items-center gap-5 p-2">
            <div
              class="w-16 h-16 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-black text-xl shadow-lg"
            >
              {{ user?.nombreUsuario?.charAt(0).toUpperCase() || "D" }}
            </div>
            <div class="flex-1">
              <p class="text-lg font-bold text-gray-900 dark:text-white">
                {{ user?.nombreUsuario }}
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ user?.correo }}
              </p>
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
