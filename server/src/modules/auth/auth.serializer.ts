import { serializeUsuario } from "@/modules/usuarios/usuario.service";
import { formatDate } from "@/utils/date";

export interface AuthUser {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
  tipo: "usuario" | "docente";
  imagen?: string | null;
  nombre?: string;
  apellido?: string;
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
    };
  }
  const serialized = serializeUsuario(user);
  return {
    ...serialized,
    tipo: "usuario",
  };
}