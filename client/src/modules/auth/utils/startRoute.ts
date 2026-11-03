/**
 * Rutas de aterrizaje disponibles después de iniciar sesión.
 *
 * Se recorren en orden y se elige la primera para la que el usuario tenga el
 * permiso indicado. Así un rol sin `dashboard:listar` (por ejemplo SECRETARIA)
 * no termina en la pantalla de acceso denegado al entrar al sistema.
 */
const START_ROUTES: Array<{ path: string; permiso: string }> = [
  { path: "/inicio", permiso: "dashboard:listar" },
  { path: "/usuarios", permiso: "usuarios:listar" },
  { path: "/roles", permiso: "roles:listar" },
  { path: "/permisos", permiso: "permisos:listar" },
  { path: "/docentes", permiso: "docentes:listar" },
  { path: "/periodos-academicos", permiso: "periodos_academicos:listar" },
  { path: "/modalidades", permiso: "modalidades:listar" },
  { path: "/programas", permiso: "programas:listar" },
  { path: "/cursos", permiso: "cursos:listar" },
  { path: "/aulas", permiso: "aulas:listar" },
  { path: "/feriados-academicos", permiso: "feriados_academicos:listar" },
  { path: "/estudiantes", permiso: "estudiantes:listar" },
  { path: "/matricula", permiso: "matriculas:listar" },
  { path: "/asistencias", permiso: "asistencias:listar" },
  { path: "/calificaciones", permiso: "calificaciones:listar" },
  { path: "/reportes", permiso: "reportes:listar" },
  { path: "/sesiones", permiso: "sesiones:listar" },
  { path: "/auditoria", permiso: "auditoria:listar" },
  { path: "/backups", permiso: "backups:listar" },
];

export function getStartRoute(
  permisos: string[] | undefined,
  rol?: string,
): string {
  if (rol === "ADMINISTRADOR") return "/inicio";

  const permitidos = new Set(permisos ?? []);
  const primeraRuta = START_ROUTES.find(({ permiso }) =>
    permitidos.has(permiso),
  );

  return primeraRuta?.path ?? "/perfil";
}
