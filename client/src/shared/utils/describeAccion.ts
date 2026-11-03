const DETALLES_ACCION: Record<string, string> = {
  "iniciar-sesion": "Ingreso al sistema",
  "cerrar-sesion": "Cierre de sesión",
  "actualizar-token": "Renovación de sesión",
  "recuperar-contrasena": "Solicitud de recuperación de acceso",
  "restablecer-contrasena": "Restablecimiento de contraseña",
  "cambiar-contrasena": "Cambio de contraseña",
  "cambiar-tema": "Cambio de tema de pantalla",
  "cambiar-estado": "Cambio de estado",
  "asignar-roles": "Asignación de roles",
  "predecir": "Re-evaluación predictiva de un grupo",
  "predecir-masivo": "Re-evaluación predictiva de toda la gestión",
  "notificar": "Alerta enviada al estudiante",
  "sincronizar": "Sincronización de datos",
  "restaurar": "Restauración de respaldo",
  "verificar": "Verificación",
  "validar": "Validación",
  "importar": "Importación de datos",
  "exportar": "Exportación de datos",
};

const OBJETOS: Record<string, string> = {
  "usuarios": "usuario",
  "docentes": "docente",
  "estudiantes": "estudiante",
  "periodos-academicos": "gestión académica",
  "modalidades": "modalidad",
  "programas": "programa",
  "cursos": "curso",
  "aulas": "aula",
  "feriados-academicos": "feriado académico",
  "matricula": "matrícula",
  "asistencia": "asistencia",
  "asistencias": "asistencia",
  "calificaciones": "calificación",
  "actividades": "actividad académica",
  "horarios": "horario",
  "roles": "rol",
  "permisos": "permiso",
  "backups": "respaldo",
  "sesiones": "sesión",
};

const VERBOS: Record<string, string> = {
  POST: "Creó",
  PUT: "Actualizó",
  PATCH: "Modificó",
  DELETE: "Eliminó",
};

function separarAccionTecnica(accion: string): { metodo: string; resto: string } {
  const coincidencia = accion.match(/^(GET|POST|PUT|PATCH|DELETE)[_-]?(.*)$/i);
  if (coincidencia) {
    return { metodo: coincidencia[1].toUpperCase(), resto: coincidencia[2].replace(/^[_-]/, "") };
  }
  return { metodo: "", resto: accion };
}

export function describeAccion(accion: string | null, metodo?: string): string {
  if (!accion) return "Actividad en el sistema";
  const { metodo: metodoAccion, resto } = separarAccionTecnica(accion);
  const verbo = metodoAccion || (metodo || "").toUpperCase();
  const clave = resto.toLowerCase().replace(/[_\s]+$/, "").replace(/_/g, "-");
  if (!clave) return verbo === "GET" ? "Consulta de datos" : "Actividad en el sistema";
  if (DETALLES_ACCION[clave]) return DETALLES_ACCION[clave];
  const objeto = OBJETOS[clave];
  if (objeto) {
    if (verbo === "GET") return `Consultó ${objeto}s`;
    const accionVerbo = VERBOS[verbo];
    if (accionVerbo) return `${accionVerbo} ${objeto}`;
  }
  const legible = clave
    .split(/[-_]/)
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return legible.charAt(0).toUpperCase() + legible.slice(1);
}
