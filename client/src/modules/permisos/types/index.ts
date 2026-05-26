export interface Permiso {
  id: string;
  nombre: string;
  descripcion?: string;
  modulo?: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: {
    id: string;
    nombreUsuario: string;
  } | null;
  actualizadoPorUser?: {
    id: string;
    nombreUsuario: string;
  } | null;
}

export interface PermisoForm {
  id?: string;
  nombre: string;
  descripcion: string;
  modulo: string;
  estado: boolean;
}
