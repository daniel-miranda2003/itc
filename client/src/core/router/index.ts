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
      meta: { requiresAuth: true, adminOnly: true },
      children: [
        {
          path: "",
          name: "inicio",
          component: () => import("@/features/dashboard/views/DashboardView.vue"),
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
          component: () => import("@/modules/perfil/views/PerfilView.vue"),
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
        {
          path: "/estudiantes",
          name: "estudiantes",
          component: () =>
            import("@/modules/estudiantes/views/EstudiantesView.vue"),
        },
        {
          path: "/estudiantes/:id",
          name: "estudiantes-detalle",
          component: () =>
            import("@/modules/estudiantes/views/DetalleEstudianteView.vue"),
        },
        {
          path: "/estudiantes/editar/:id",
          name: "estudiantes-editar",
          component: () =>
            import("@/modules/estudiantes/views/FormularioEstudianteView.vue"),
        },
        {
          path: "/matricula",
          name: "matricula",
          component: () =>
            import("@/modules/matricula/views/MatriculaView.vue"),
        },
        {
          path: "/asistencias",
          name: "admin-asistencias",
          component: () =>
            import("@/modules/admin-panel/views/AdminAsistenciasView.vue"),
        },
        {
          path: "/calificaciones",
          name: "admin-calificaciones",
          component: () =>
            import("@/modules/admin-panel/views/AdminCalificacionesView.vue"),
        },
        {
          path: "/sesiones",
          name: "sesiones",
          meta: { roles: ["ADMINISTRADOR", "GERENTE"] },
          component: () => import("@/features/sesiones/views/SesionesView.vue"),
        },
        {
          path: "/auditoria",
          name: "auditoria",
          meta: { roles: ["ADMINISTRADOR"] },
          component: () => import("@/features/auditoria/views/AuditoriaView.vue"),
        },
        {
          path: "/reportes",
          name: "reportes",
          meta: { roles: ["ADMINISTRADOR", "GERENTE"] },
          component: () => import("@/modules/reportes/views/ReportesView.vue"),
        },
        {
          path: "/reportes/:tipo",
          name: "reporte-gestion",
          meta: { roles: ["ADMINISTRADOR", "GERENTE"] },
          component: () => import("@/modules/reportes/views/ReporteDetalleView.vue"),
        },
      ],
    },
    {
      path: "/docente-panel",
      component: () =>
        import("@/modules/docente-panel/layouts/DocentePanelLayout.vue"),
      meta: { requiresAuth: true, docenteOnly: true },
      children: [
        {
          path: "inicio",
          name: "docente-inicio",
          component: () =>
            import("@/modules/docente-panel/views/DocenteInicioView.vue"),
        },
        {
          path: "cursos",
          name: "docente-cursos",
          meta: { title: "Mis Cursos" },
          component: () =>
            import("@/modules/docente-panel/views/MisCursosView.vue"),
        },
        {
          path: "cursos/:id",
          name: "docente-curso-detalle",
          meta: { title: "Detalle del Curso" },
          component: () =>
            import("@/modules/docente-panel/views/ParaleloDetalleView.vue"),
        },
        {
          path: "cursos/:paraleloId/estudiantes/:estudianteId",
          name: "docente-estudiante-detalle",
          meta: { title: "Detalle del Estudiante" },
          component: () =>
            import("@/modules/docente-panel/views/DetalleEstudianteView.vue"),
        },
        {
          path: "horario",
          name: "docente-horario",
          meta: { title: "Mi Horario" },
          component: () =>
            import("@/modules/docente-panel/views/MiHorarioView.vue"),
        },
        {
          path: "asistencias",
          name: "docente-asistencias",
          meta: { title: "Asistencias" },
          component: () =>
            import("@/modules/docente-panel/views/AsistenciasView.vue"),
        },
        {
          path: "calificaciones",
          name: "docente-calificaciones",
          meta: { title: "Calificaciones" },
          component: () =>
            import("@/modules/docente-panel/views/CalificacionesView.vue"),
        },
        {
          path: "perfil",
          name: "docente-perfil",
          meta: { title: "Mi Perfil" },
          component: () =>
            import("@/modules/docente-panel/views/PerfilDocenteView.vue"),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const guestOnly = to.matched.some((record) => record.meta.guestOnly);
  const adminOnly = to.matched.some((record) => record.meta.adminOnly);
  const docenteOnly = to.matched.some((record) => record.meta.docenteOnly);
  const roles = to.matched.flatMap((record) => (record.meta.roles as string[]) || []);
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
    if (adminOnly && authStore.currentUser?.tipo === "docente") {
      return { name: "docente-inicio" };
    }
    if (docenteOnly && authStore.currentUser?.tipo !== "docente") {
      return { name: "inicio" };
    }
    if (roles.length > 0) {
      const userRol = authStore.currentUser?.rol?.nombre;
      if (!userRol || !roles.includes(userRol)) {
        return { name: "inicio" };
      }
    }
  } else if (guestOnly) {
    if (authStore.isAuthenticated) {
      if (authStore.currentUser?.tipo === "docente") {
        return { name: "docente-inicio" };
      }
      return { name: "inicio" };
    }
  }
});

router.afterEach((to) => {
  const baseTitle = "ITC";
  let pageTitle = "";

  if (to.meta.title) {
    pageTitle = to.meta.title as string;
  } else if (to.name) {
    // Convert string like "admin-asistencias" to "Admin Asistencias"
    pageTitle = (to.name as string)
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  document.title = pageTitle ? `${baseTitle} | ${pageTitle}` : baseTitle;
});

export default router;
