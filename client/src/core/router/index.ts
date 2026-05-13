import { createRouter, createWebHistory } from "vue-router";
import LoginView from "@/modules/auth/views/LoginView.vue";
import { useAuthStore } from "@/modules/auth/stores/authStore";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      redirect: "/login",
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: "/inicio",
      component: () => import("@/shared/layouts/MainLayout.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          name: "inicio",
          component: () => import("@/modules/dashboard/views/InicioView.vue"),
        },
        {
          path: "/usuarios",
          name: "usuarios",
          component: () => import("@/modules/usuarios/views/UsuariosView.vue"),
        },
        {
          path: "/roles",
          name: "roles",
          component: () => import("@/modules/roles/views/RolesView.vue"),
        },
        {
          path: "/permisos",
          name: "permisos",
          component: () => import("@/modules/permisos/views/PermisosView.vue"),
        },
        {
          path: "/docentes",
          name: "docentes",
          component: () => import("@/modules/docentes/views/DocentesView.vue"),
        },
        {
          path: "/docentes/registro",
          name: "docentes-registro",
          component: () =>
            import("@/modules/docentes/views/FormularioDocenteView.vue"),
        },
        {
          path: "/docentes/editar/:id",
          name: "docentes-editar",
          component: () =>
            import("@/modules/docentes/views/FormularioDocenteView.vue"),
        },
        {
          path: "/perfil",
          name: "perfil",
          component: () => import("@/modules/profile/views/ProfileView.vue"),
        },
        {
          path: "/periodos-academicos",
          name: "periodos-academicos",
          component: () =>
            import("@/modules/periodos-academicos/views/PeriodosAcademicosView.vue"),
        },
        {
          path: "/modalidades",
          name: "modalidades",
          component: () =>
            import("@/modules/modalidades/views/ModalidadesView.vue"),
        },
        {
          path: "/programas",
          name: "programas",
          component: () =>
            import("@/modules/programas/views/ProgramasView.vue"),
        },
        {
          path: "/aulas",
          name: "aulas",
          component: () => import("@/modules/aulas/views/AulasView.vue"),
        },
        {
          path: "/feriados-academicos",
          name: "feriados-academicos",
          component: () =>
            import("@/modules/feriados-academicos/views/FeriadosAcademicosView.vue"),
        },
        {
          path: "/cursos",
          name: "cursos",
          component: () => import("@/modules/cursos/views/CursosView.vue"),
        },
        {
          path: "/cursos/registro",
          name: "cursos-registro",
          component: () =>
            import("@/modules/cursos/views/FormularioCursoView.vue"),
        },
        {
          path: "/cursos/editar/:id",
          name: "cursos-editar",
          component: () =>
            import("@/modules/cursos/views/FormularioCursoView.vue"),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const guestOnly = to.matched.some((record) => record.meta.guestOnly);
  const authStore = useAuthStore();

  if (
    !authStore.sessionInitialized &&
    !authStore.isAuthenticated &&
    !authStore.isLoading
  ) {
    await authStore.fetchProfile();
    authStore.sessionInitialized = true;
  }

  if (requiresAuth) {
    if (!authStore.isAuthenticated) {
      return { name: "login" };
    }
  } else if (guestOnly) {
    if (authStore.isAuthenticated) {
      return { name: "inicio" };
    }
  }
});

export default router;
