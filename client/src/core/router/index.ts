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
      path: "/403",
      name: "403",
      component: () => import("@/shared/views/UnauthorizedView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "404",
      component: () => import("@/shared/views/NotFoundView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/inicio",
      component: () => import("@/shared/layouts/MainLayout.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          name: "inicio",
          component: () =>
            import("@/features/dashboard/views/DashboardView.vue"),
          meta: { requiredPermission: "dashboard:listar" },
        },
        {
          path: "/usuarios",
          name: "usuarios",
          component: () => import("@/modules/usuarios/views/UsuariosView.vue"),
          meta: { requiredPermission: "usuarios:listar" },
        },
        {
          path: "/roles",
          name: "roles",
          component: () => import("@/modules/roles/views/RolesView.vue"),
          meta: { requiredPermission: "roles:listar" },
        },
        {
          path: "/permisos",
          name: "permisos",
          component: () => import("@/modules/permisos/views/PermisosView.vue"),
          meta: { requiredPermission: "permisos:listar" },
        },
        {
          path: "/docentes",
          name: "docentes",
          component: () => import("@/modules/docentes/views/DocentesView.vue"),
          meta: { requiredPermission: "docentes:listar" },
        },
        {
          path: "/docentes/registro",
          name: "docentes-registro",
          component: () =>
            import("@/modules/docentes/views/FormularioDocenteView.vue"),
          meta: { requiredPermission: "docentes:crear" },
        },
        {
          path: "/docentes/editar/:id",
          name: "docentes-editar",
          component: () =>
            import("@/modules/docentes/views/FormularioDocenteView.vue"),
          meta: { requiredPermission: "docentes:editar" },
        },
        {
          path: "/docentes/panel",
          name: "docentes-panel",
          meta: { title: "Panel del Docente", requiredPermission: "panel_docente:listar" },
          component: () =>
            import("@/modules/docentes/views/SeleccionarDocenteView.vue"),
        },
        {
          path: "/docentes/detalle/:id",
          name: "docentes-detalle",
          meta: { title: "Panel del Docente", requiredPermission: "docentes:listar" },
          component: () =>
            import("@/modules/docentes/views/DocenteDetalleView.vue"),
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
          meta: { requiredPermission: "periodos_academicos:listar" },
        },
        {
          path: "/modalidades",
          name: "modalidades",
          component: () =>
            import("@/modules/modalidades/views/ModalidadesView.vue"),
          meta: { requiredPermission: "modalidades:listar" },
        },
        {
          path: "/programas",
          name: "programas",
          component: () =>
            import("@/modules/programas/views/ProgramasView.vue"),
          meta: { requiredPermission: "programas:listar" },
        },
        {
          path: "/aulas",
          name: "aulas",
          component: () => import("@/modules/aulas/views/AulasView.vue"),
          meta: { requiredPermission: "aulas:listar" },
        },
        {
          path: "/feriados-academicos",
          name: "feriados-academicos",
          component: () =>
            import("@/modules/feriados-academicos/views/FeriadosAcademicosView.vue"),
          meta: { requiredPermission: "feriados_academicos:listar" },
        },
        {
          path: "/cursos",
          name: "cursos",
          component: () => import("@/modules/cursos/views/CursosView.vue"),
          meta: { requiredPermission: "cursos:listar" },
        },
        {
          path: "/cursos/registro",
          name: "cursos-registro",
          component: () =>
            import("@/modules/cursos/views/FormularioCursoView.vue"),
          meta: { requiredPermission: "cursos:crear" },
        },
        {
          path: "/cursos/editar/:id",
          name: "cursos-editar",
          component: () =>
            import("@/modules/cursos/views/FormularioCursoView.vue"),
          meta: { requiredPermission: "cursos:editar" },
        },
        {
          path: "/estudiantes",
          name: "estudiantes",
          component: () =>
            import("@/modules/estudiantes/views/EstudiantesView.vue"),
          meta: { requiredPermission: "estudiantes:listar" },
        },
        {
          path: "/estudiantes/:id",
          name: "estudiantes-detalle",
          component: () =>
            import("@/modules/estudiantes/views/DetalleEstudianteView.vue"),
          meta: { requiredPermission: "estudiantes:listar" },
        },
        {
          path: "/estudiantes/editar/:id",
          name: "estudiantes-editar",
          component: () =>
            import("@/modules/estudiantes/views/FormularioEstudianteView.vue"),
          meta: { requiredPermission: "estudiantes:editar" },
        },
        {
          path: "/matricula",
          name: "matricula",
          component: () =>
            import("@/modules/matricula/views/MatriculaView.vue"),
          meta: { requiredPermission: "matriculas:listar" },
        },
        {
          path: "/asistencias",
          name: "admin-asistencias",
          component: () =>
            import("@/modules/admin-panel/views/AdminAsistenciasView.vue"),
          meta: { requiredPermission: "asistencias:listar" },
        },
        {
          path: "/calificaciones",
          name: "admin-calificaciones",
          component: () =>
            import("@/modules/admin-panel/views/AdminCalificacionesView.vue"),
          meta: { requiredPermission: "calificaciones:listar" },
        },
        {
          path: "/sesiones",
          name: "sesiones",
          meta: { requiredPermission: "sesiones:listar" },
          component: () => import("@/features/sesiones/views/SesionesView.vue"),
        },
        {
          path: "/auditoria",
          name: "auditoria",
          meta: { requiredPermission: "auditoria:listar" },
          component: () =>
            import("@/features/auditoria/views/AuditoriaView.vue"),
        },
        {
          path: "/reportes",
          name: "reportes",
          meta: { requiredPermission: "reportes:listar" },
          component: () => import("@/modules/reportes/views/ReportesView.vue"),
        },
        {
          path: "/reportes/:tipo",
          name: "reporte-gestion",
          meta: { requiredPermission: "reportes:listar" },
          component: () =>
            import("@/modules/reportes/views/ReporteDetalleView.vue"),
        },
        {
          path: "/backups",
          name: "backups",
          meta: { requiredPermission: "backups:listar", title: "Respaldos" },
          component: () => import("@/modules/backups/views/BackupsView.vue"),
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
  const docenteOnly = to.matched.some((record) => record.meta.docenteOnly);
  const requiredPermission = to.matched.flatMap(
    (record) => (record.meta.requiredPermission as string) || [],
  ).filter(Boolean);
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
    if (docenteOnly && authStore.currentUser?.tipo !== "docente") {
      return { name: "inicio" };
    }
    if (requiredPermission.length > 0 && authStore.currentUser?.tipo !== "docente") {
      const userRol = authStore.currentUser?.rol?.nombre;
      const userPermisos: string[] = authStore.currentUser?.permisos || [];
      const hasPermission = requiredPermission.some((p) => userPermisos.includes(p));
      if (userRol === "ADMINISTRADOR") {
      } else if (!hasPermission) {
        return { name: "403" };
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
    pageTitle = (to.name as string)
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  document.title = pageTitle ? `${baseTitle} | ${pageTitle}` : baseTitle;
});

export default router;
