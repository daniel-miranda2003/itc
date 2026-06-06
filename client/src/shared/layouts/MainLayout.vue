<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { useDark, useToggle } from "@vueuse/core";
import { useRouter, useRoute } from "vue-router";
import { useFullscreen } from "@vueuse/core";
import { authService } from "@/modules/auth/services/authService";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { apiClient } from "@/core/http/axios";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import {
  Home,
  Users,
  LogOut,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  User,
  Shield,
  Key,
  ChevronDown,
  Maximize,
  Minimize,
  ChevronRight as ChevronRightIcon,
  CalendarDays,
  BookOpen,
  GraduationCap,
  DoorOpen,
  PartyPopper,
  Library,
  Briefcase,
  UserPlus,
  Radio,
  ShieldAlert,
} from "lucide-vue-next";
import Menu from "primevue/menu";

const router = useRouter();
const route = useRoute();
const isDark = useDark();
const toggleDark = useToggle(isDark);
const { toggle: toggleFullscreen, isFullscreen } = useFullscreen();
const isSidebarOpen = ref(true);
const appTitle = import.meta.env.VITE_APP_NAME;
const authStore = useAuthStore();
const currentUser = computed(() => authStore.currentUser);
const accordionState = reactive(new Map<string, boolean>());

const showSessionWarning = ref(false);
const sessionTimer = ref<any>(null);
const SESSION_TIMEOUT = 4 * 60 * 60 * 1000;
const WARNING_BEFORE = 5 * 60 * 1000;

const startSessionTimer = () => {
  if (sessionTimer.value) clearTimeout(sessionTimer.value);
  showSessionWarning.value = false;
  sessionTimer.value = setTimeout(() => {
    showSessionWarning.value = true;
  }, SESSION_TIMEOUT - WARNING_BEFORE);
};

const extendSession = async () => {
  try {
    const response = await apiClient.post("/auth/actualizar-token");
    if (response.data.success) {
      showSessionWarning.value = false;
      startSessionTimer();
    } else {
      handleLogout();
    }
  } catch {
    handleLogout();
  }
};

const breadcrumbs = computed(() => {
  const pathSegments = route.path.split("/").filter((p) => p);
  const crumbs: Array<{ label: string; route?: string }> = [];

  const routeNames: Record<string, string> = {
    inicio: "Inicio",
    usuarios: "Usuarios",
    roles: "Roles",
    permisos: "Permisos",
    docentes: "Docentes",
    estudiantes: "Estudiantes",
    "periodos-academicos": "Periodos Académicos",
    modalidades: "Modalidades",
    programas: "Programas",
    aulas: "Aulas",
    cursos: "Cursos",
    matricula: "Matrícula",
    asistencias: "Asistencias",
    calificaciones: "Calificaciones",
    "feriados-academicos": "Feriados Académicos",
    configuracion: "Configuración",
    perfil: "Mi Perfil",
  };

  const routeActions: Record<string, Record<string, string>> = {
    usuarios: {
      nuevo: "Nuevo Usuario",
      editar: "Editar Usuario",
      registro: "Registrar Usuario",
    },
    roles: {
      nuevo: "Nuevo Rol",
      editar: "Editar Rol",
      registro: "Registrar Rol",
    },
    permisos: {
      nuevo: "Nuevo Permiso",
      editar: "Editar Permiso",
      registro: "Registrar Permiso",
    },
    docentes: {
      nuevo: "Nuevo Docente",
      editar: "Editar Docente",
      registro: "Registrar Docente",
    },
    estudiantes: {
      nuevo: "Nuevo Estudiante",
      editar: "Editar Estudiante",
      registro: "Registrar Estudiante",
    },
    "periodos-academicos": {
      nuevo: "Nuevo Período",
      editar: "Editar Período",
      registro: "Registrar Período",
    },
    modalidades: {
      nuevo: "Nueva Modalidad",
      editar: "Editar Modalidad",
      registro: "Registrar Modalidad",
    },
    programas: {
      nuevo: "Nuevo Programa",
      editar: "Editar Programa",
      registro: "Registrar Programa",
    },
    aulas: {
      nuevo: "Nueva Aula",
      editar: "Editar Aula",
      registro: "Registrar Aula",
    },
    cursos: {
      nuevo: "Nuevo Curso",
      editar: "Editar Curso",
      registro: "Registrar Curso",
    },
    "feriados-academicos": {
      nuevo: "Nuevo Feriado",
      editar: "Editar Feriado",
      registro: "Registrar Feriado",
    },
    matricula: {},
    asistencias: {},
    calificaciones: {},
    configuracion: { perfil: "Mi Perfil" },
    perfil: {},
  };

  if (pathSegments.length === 0 || pathSegments[0] === "inicio") {
    crumbs.push({ label: "Inicio", route: "/inicio" });
  } else {
    const firstSegment = pathSegments[0];
    crumbs.push({
      label: routeNames[firstSegment] || firstSegment,
      route: "/" + firstSegment,
    });

    if (pathSegments.length > 1) {
      const action = pathSegments[1];
      const actions = routeActions[firstSegment] || {};
      if (actions[action]) {
        crumbs.push({ label: actions[action] });
      }
    }

    if (
      route.name &&
      typeof route.name === "string" &&
      route.name.endsWith("-detalle")
    ) {
      const detailLabels: Record<string, string> = {
        estudiantes: "Detalle Estudiante",
        usuarios: "Detalle Usuario",
        roles: "Detalle Rol",
        permisos: "Detalle Permiso",
        docentes: "Detalle Docente",
        cursos: "Detalle Curso",
        aulas: "Detalle Aula",
        programas: "Detalle Programa",
        "periodos-academicos": "Detalle Período",
        "feriados-academicos": "Detalle Feriado",
        modalidades: "Detalle Modalidad",
        matricula: "Detalle Matrícula",
      };
      if (detailLabels[firstSegment]) {
        crumbs.push({ label: detailLabels[firstSegment] });
      }
    }
  }

  return crumbs;
});

const menuItems = ref([
  { icon: Home, label: "Inicio", route: "/inicio" },
  {
    icon: Users,
    label: "Gestión de Usuarios",
    isAccordion: true,
    isOpen: false,
    subItems: [
      { icon: User, label: "Usuarios", route: "/usuarios" },
      { icon: Shield, label: "Roles", route: "/roles" },
      { icon: Key, label: "Permisos", route: "/permisos" },
    ],
  },
  {
    icon: Briefcase,
    label: "Gestión Docente",
    isAccordion: true,
    isOpen: false,
    subItems: [{ icon: GraduationCap, label: "Docentes", route: "/docentes" }],
  },
  {
    icon: GraduationCap,
    label: "Gestión Académica",
    isAccordion: true,
    isOpen: false,
    subItems: [
      {
        icon: CalendarDays,
        label: "Periodos",
        route: "/periodos-academicos",
      },
      { icon: BookOpen, label: "Modalidades", route: "/modalidades" },
      { icon: GraduationCap, label: "Programas", route: "/programas" },
      { icon: Library, label: "Cursos", route: "/cursos" },
      { icon: DoorOpen, label: "Aulas", route: "/aulas" },
      {
        icon: PartyPopper,
        label: "Feriados",
        route: "/feriados-academicos",
      },
      {
        icon: User,
        label: "Estudiantes",
        route: "/estudiantes",
      },
      {
        icon: UserPlus,
        label: "Matrícula",
        route: "/matricula",
      },
      {
        icon: CalendarDays,
        label: "Asistencias",
        route: "/asistencias",
      },
      {
        icon: GraduationCap,
        label: "Calificaciones",
        route: "/calificaciones",
      },
    ],
  },
  { icon: Radio, label: "Sesiones", route: "/sesiones", rolRequerido: ["ADMINISTRADOR", "GERENTE"] },
  { icon: ShieldAlert, label: "Auditoría", route: "/auditoria", rolRequerido: ["ADMINISTRADOR"] },
]);

const userRol = computed(() => currentUser.value?.rol?.nombre);

const menuItemsFiltrados = computed(() => {
  return menuItems.value.reduce((acc: any[], item: any) => {
    if (item.rolRequerido) {
      if (userRol.value && item.rolRequerido.includes(userRol.value)) {
        acc.push({ ...item, isOpen: accordionState.get(item.label) ?? false });
      }
      return acc;
    }
    if (item.subItems) {
      const hijosVisibles = item.subItems.filter((sub: any) => {
        if (sub.rolRequerido) {
          return userRol.value && sub.rolRequerido.includes(userRol.value);
        }
        return true;
      });
      if (hijosVisibles.length > 0) {
        acc.push({ ...item, isOpen: accordionState.get(item.label) ?? false, subItems: hijosVisibles });
      }
      return acc;
    }
    acc.push({ ...item, isOpen: accordionState.get(item.label) ?? false });
    return acc;
  }, []);
});

const toggleAccordion = (item: any) => {
  if (item.isAccordion) {
    const next = !accordionState.get(item.label);
    accordionState.set(item.label, next);
    if (!isSidebarOpen.value) {
      isSidebarOpen.value = true;
    }
  }
};

const profileMenu = ref();
const profileItems = ref([
  {
    label: "Mi Perfil",
    icon: "pi pi-user",
    command: () => router.push("/perfil"),
  },
  {
    label: "Cerrar Sesión",
    icon: "pi pi-sign-out",
    command: () => confirmLogout(),
  },
]);

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const toggleProfileMenu = (event: any) => {
  profileMenu.value.toggle(event);
};

const showLogoutDialog = ref(false);

const confirmLogout = () => {
  showLogoutDialog.value = true;
};

const handleLogout = async () => {
  await authService.logout();
  authStore.logout();
  router.push("/login");
};

const handleSessionExpired = () => {
  authStore.logout();
  router.push("/login");
};

onMounted(() => {
  if (!authStore.isAuthenticated) {
    authStore.fetchProfile();
  }
  startSessionTimer();
  window.addEventListener("auth:session-expired", handleSessionExpired);
});

onUnmounted(() => {
  window.removeEventListener("auth:session-expired", handleSessionExpired);
});
</script>

<template>
  <div
    class="flex h-screen bg-gray-50 dark:bg-[#0f0f0f] transition-colors duration-500 overflow-hidden font-sans"
  >
    <aside
      :class="[
        'bg-white dark:bg-[#161616] border-r border-gray-200 dark:border-[#222] transition-all duration-500 ease-in-out flex flex-col relative z-30 shadow-sm',
        isSidebarOpen ? 'w-72' : 'w-20',
      ]"
    >
      <!-- Logo con ícono -->
      <div
        class="h-20 flex items-center justify-center px-4 border-b border-gray-100 dark:border-[#222]"
      >
        <div class="flex flex-col items-center animate-in fade-in duration-500">
          <template v-if="isSidebarOpen">
            <img
              src="/images/logos/logo-dark-itc.webp"
              alt="ITC"
              class="h-10 w-auto dark:hidden"
            />
            <img
              src="/images/logos/logo-light-itc.webp"
              alt="ITC"
              class="h-10 w-auto hidden dark:block"
            />
          </template>
          <template v-else>
            <img
              src="/images/logos/logo-dark-itc.webp"
              alt="ITC"
              class="h-8 w-auto dark:hidden"
            />
            <img
              src="/images/logos/logo-light-itc.webp"
              alt="ITC"
              class="h-8 w-auto hidden dark:block"
            />
          </template>
        </div>
      </div>

      <!-- Dividers semánticos - Navegación principal -->
      <nav class="flex-1 px-3 py-4 overflow-y-auto custom-scrollbar">
        <template v-for="(item, index) in menuItemsFiltrados" :key="index">
          <!-- Item simple -->
          <router-link
            v-if="!item.isAccordion"
            :to="item.route || ''"
            class="flex items-center h-11 rounded-xl transition-all duration-300 group relative mb-1 hover:bg-gray-50 dark:hover:bg-[#222]"
          >
            <div
              v-if="$route.path === item.route"
              class="absolute left-0 w-1 h-5 bg-[var(--p-primary-700)] dark:bg-[var(--p-primary-400)] rounded-r-full"
            ></div>
            <div class="w-full flex items-center px-3">
              <component
                :is="item.icon"
                class="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110"
                :class="[
                  $route.path === item.route
                    ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                    : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200',
                ]"
              />
              <span
                v-if="isSidebarOpen"
                class="ml-3 font-medium text-sm tracking-tight transition-opacity duration-500 whitespace-nowrap"
                :class="[
                  $route.path === item.route
                    ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                    : 'text-gray-500 group-hover:text-gray-900 dark:group-hover:text-gray-300',
                ]"
              >
                {{ item.label }}
              </span>
            </div>
          </router-link>

          <!-- Accordion group -->
          <div v-else class="flex flex-col mb-2">
            <button
              @click="toggleAccordion(item)"
              class="flex items-center justify-between h-11 w-full rounded-xl transition-all duration-300 group px-3 mb-1 hover:bg-gray-50 dark:hover:bg-[#222] relative"
            >
              <div
                v-if="
                  item.subItems?.some((sub: any) => $route.path === sub.route)
                "
                class="absolute left-0 w-1 h-5 bg-[var(--p-primary-700)] dark:bg-[var(--p-primary-400)] rounded-r-full"
              ></div>
              <div class="flex items-center">
                <component
                  :is="item.icon"
                  class="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110"
                  :class="[
                    item.subItems?.some((sub: any) => $route.path === sub.route)
                      ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                      : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200',
                  ]"
                />
                <span
                  v-if="isSidebarOpen"
                  class="ml-3 font-medium text-sm tracking-tight transition-opacity duration-500 whitespace-nowrap"
                  :class="[
                    item.subItems?.some((sub: any) => $route.path === sub.route)
                      ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                      : 'text-gray-500 group-hover:text-gray-900 dark:group-hover:text-gray-300',
                  ]"
                >
                  {{ item.label }}
                </span>
              </div>
              <ChevronDown
                v-if="isSidebarOpen"
                class="w-4 h-4 text-gray-400 transition-transform duration-300"
                :class="item.isOpen ? 'rotate-180' : ''"
              />
            </button>

            <!-- Subitems con línea guía -->
            <div
              v-show="item.isOpen && isSidebarOpen"
              class="flex flex-col pl-4 ml-3 border-l-[1.5px] border-gray-200 dark:border-[#333] space-y-0.5 animate-in slide-in-from-top-2 duration-300"
            >
              <router-link
                v-for="(subItem, subIndex) in item.subItems"
                :key="subIndex"
                :to="subItem.route || ''"
                class="flex items-center h-9 rounded-lg transition-all duration-300 group relative px-3 ml-0 hover:bg-gray-50 dark:hover:bg-[#222]"
              >
                <div
                  v-if="$route.path === subItem.route"
                  class="absolute -left-[17px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[var(--p-primary-700)] dark:bg-[var(--p-primary-400)]"
                ></div>
                <component
                  :is="subItem.icon"
                  class="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110"
                  :class="[
                    $route.path === subItem.route
                      ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                      : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200',
                  ]"
                />
                <span
                  class="ml-3 font-medium text-xs tracking-tight whitespace-nowrap"
                  :class="[
                    $route.path === subItem.route
                      ? 'text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)]'
                      : 'text-gray-500 group-hover:text-gray-900 dark:group-hover:text-gray-300',
                  ]"
                >
                  {{ subItem.label }}
                </span>
              </router-link>
            </div>
          </div>
        </template>
      </nav>
      <div class="p-3 border-t-[0.5px] border-gray-200 dark:border-[#333]">
        <button
          @click="confirmLogout"
          class="flex items-center w-full h-11 px-3 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all group"
        >
          <LogOut class="w-5 h-5 shrink-0 transition-colors" />
          <span
            v-if="isSidebarOpen"
            class="ml-3 font-medium text-sm whitespace-nowrap"
          >
            Cerrar Sesión
          </span>
        </button>
      </div>

      <button
        @click="toggleSidebar"
        class="absolute -right-3 top-24 w-6 h-6 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform z-40"
      >
        <ChevronLeft v-if="isSidebarOpen" class="w-3.5 h-3.5 text-gray-400" />
        <ChevronRight v-else class="w-3.5 h-3.5 text-gray-400" />
      </button>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <header
        class="h-20 bg-white dark:bg-[#161616] border-b border-gray-200 dark:border-[#222] flex items-center justify-between px-8 z-20"
      >
        <div class="flex items-center gap-4">
          <nav class="flex items-center gap-2">
            <template v-for="(crumb, index) in breadcrumbs" :key="index">
              <router-link
                v-if="index < breadcrumbs.length - 1"
                :to="crumb.route || ''"
                class="text-sm font-bold text-gray-500 hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors"
              >
                {{ crumb.label }}
              </router-link>
              <span
                v-else
                class="text-sm font-black text-gray-900 dark:text-white"
              >
                {{ crumb.label }}
              </span>
              <ChevronRightIcon
                v-if="index < breadcrumbs.length - 1"
                class="w-4 h-4 text-gray-300"
              />
            </template>
          </nav>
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
                {{ currentUser?.nombreUsuario || "Usuario" }}
              </span>
              <span
                class="text-[10px] font-bold text-green-500 uppercase tracking-tighter"
              >
                En Línea
              </span>
            </div>
            <div class="relative">
              <div
                class="w-10 h-10 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-black text-sm shadow-xl ring-4 ring-gray-100 dark:ring-[#222]"
              >
                {{ currentUser?.nombreUsuario?.charAt(0).toUpperCase() || "U" }}
              </div>
              <div
                class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-[#161616] rounded-full"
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

      <main
        class="flex-1 overflow-y-auto relative bg-[#f9fafb] dark:bg-[#0f0f0f] flex flex-col"
      >
        <div class="p-6 lg:p-10 flex-1">
          <RouterView />
        </div>

        <footer
          class="p-6 border-t border-gray-100 dark:border-[#222] bg-white dark:bg-[#161616]/50 flex justify-center"
        >
          <p
            class="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
          >
            © 2025 {{ appTitle }} - Todos los derechos reservados
          </p>
        </footer>
      </main>
    </div>
    <Dialog
      v-model:visible="showLogoutDialog"
      header="Confirmar Cierre de Sesión"
      :modal="true"
      :draggable="false"
      :dismissableMask="false"
      class="!w-[90vw] !max-w-[400px] logout-dialog"
    >
      <div class="py-4">
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          ¿Estás seguro de que deseas cerrar tu sesión actual? Deberás ingresar
          tus credenciales nuevamente para acceder.
        </p>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-end">
          <Button
            label="Cancelar"
            variant="text"
            @click="showLogoutDialog = false"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
          />
          <Button
            label="Cerrar Sesión"
            @click="handleLogout"
            class="!bg-red-500 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg hover:bg-red-600"
          />
        </div>
      </template>
    </Dialog>

    <Dialog
      v-model:visible="showSessionWarning"
      header="Tu sesión está por expirar"
      :modal="true"
      :draggable="false"
      :closable="false"
      class="!w-[90vw] !max-w-[400px] session-dialog"
    >
      <div class="py-4 flex flex-col items-center text-center gap-4">
        <div
          class="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center"
        >
          <Key class="w-8 h-8 text-amber-600 dark:text-amber-400" />
        </div>
        <p class="text-gray-600 dark:text-gray-300 font-medium">
          Tu sesión expirará en menos de 5 minutos por inactividad. ¿Deseas
          mantener tu sesión activa?
        </p>
      </div>
      <template #footer>
        <div class="flex gap-3 justify-center w-full">
          <Button
            label="Cerrar Sesión"
            variant="text"
            @click="handleLogout"
            class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest flex-1"
          />
          <Button
            label="Mantener Sesión"
            @click="extendSession"
            class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg hover:opacity-90 flex-1"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.active-link {
  background-color: #f9fafb;
}

.dark .active-link {
  background-color: #222;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #333;
}
</style>
