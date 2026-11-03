import { serializeUsuario } from "@/modules/usuarios/usuario.service";
import { formatDate, formatDateTime } from "@/utils/date";

export interface AuthUser {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
  tipo: "usuario" | "docente";
  permisos: string[];
  imagen?: string | null;
  nombre?: string;
  apellido?: string;
  segundoApellido?: string | null;
  ci?: string;
  fechaNacimiento?: string | null;
  fechaNacimientoRaw?: string | null;
  lugarNacimiento?: string | null;
  telefono?: string;
  genero?: string;
  especialidad?: string | null;
  gradoAcademico?: string | null;
  estado?: boolean;
  creadoEn?: string;
  actualizadoEn?: string;
  dosFactorHabilitado?: boolean;
  dosFactorMetodo?: string | null;
}

export function isDocente(user: any): boolean {
  return user?.tipo === "docente";
}

function extractPermisos(user: any): string[] {
  const permisos = user?.rol?.permisos ?? user?.roles?.permisos ?? user?.permisos;
  if (Array.isArray(permisos)) {
    return permisos
      .filter((p: any) => p?.estado !== false)
      .map((p: any) => (typeof p === "string" ? p : (p?.nombre as string)));
  }
  return [];
}

export function serializeAuthUser(user: any): AuthUser {
  if (isDocente(user)) {
    return {
      id: user.id,
      correo: user.correo,
      nombreUsuario: user.nombreUsuario || `${user.nombre} ${user.apellido}`,
      rol: user.rol || { nombre: "DOCENTE" },
      tipo: "docente",
      permisos: [],
      imagen: user.imagen || null,
      nombre: user.nombre,
      apellido: user.apellido,
      segundoApellido: user.segundoApellido || null,
      ci: user.ci,
      fechaNacimiento: user.fechaNacimiento ? formatDate(user.fechaNacimiento) : null,
      fechaNacimientoRaw: user.fechaNacimiento ? new Date(user.fechaNacimiento).toISOString() : null,
      lugarNacimiento: user.lugarNacimiento || null,
      telefono: user.telefono,
      genero: user.genero,
      especialidad: user.especialidad || null,
      gradoAcademico: user.gradoAcademico || null,
      estado: user.estado,
      creadoEn: formatDateTime(user.creadoEn),
      actualizadoEn: formatDateTime(user.actualizadoEn),
      dosFactorHabilitado: user.dosFactorHabilitado ?? false,
      dosFactorMetodo: user.dosFactorMetodo ?? null,
    };
  }
  const serialized = serializeUsuario(user);
  return {
    ...serialized,
    tipo: "usuario",
    permisos: extractPermisos(user),
  };
}
