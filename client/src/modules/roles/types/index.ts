import type { Permiso } from "@/modules/permisos/types";

export interface Rol {
  id: string;
  nombre: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  permisos: Permiso[];
  _count?: {
    usuarios: number;
  };
  creadoPorUser?: {
    id: string;
    nombreUsuario: string;
  } | null;
  actualizadoPorUser?: {
    id: string;
    nombreUsuario: string;
  } | null;
}

export interface RolForm {
  id?: string;
  nombre: string;
  estado: boolean;
  permisos: string[];
}
