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
}

export interface RolForm {
  id?: string;
  nombre: string;
  estado: boolean;
  permisos: string[];
}
