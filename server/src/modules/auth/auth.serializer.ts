import { serializeUsuario } from "@/modules/usuarios/usuario.service";
import { formatDate, formatDateTime } from "@/utils/date";

export interface AuthUser {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
  tipo: "usuario" | "docente";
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

export function serializeAuthUser(user: any): AuthUser {
  if (isDocente(user)) {
    return {
      id: user.id,
      correo: user.correo,
      nombreUsuario: user.nombreUsuario || `${user.nombre} ${user.apellido}`,
      rol: user.rol || { nombre: "DOCENTE" },
      tipo: "docente",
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
  };
}
