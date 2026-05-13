export interface Permiso {
  id: string;
  nombre: string;
  descripcion?: string;
  modulo?: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PermisoForm {
  id?: string;
  nombre: string;
  descripcion: string;
  modulo: string;
  estado: boolean;
}
