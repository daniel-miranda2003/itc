export interface Modalidad {
  id: string;
  nombre: string;
  duracionMeses: number;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
}

export interface ModalidadForm {
  id?: string;
  nombre: string;
  duracionMeses: number | null;
  estado: boolean;
}

export interface ModalidadListResponse {
  modalidades: Modalidad[];
  total: number;
}

export interface ListParams {
  page: number;
  limit: number;
  search?: string | null;
  sortField?: string;
  sortOrder?: number;
  estado?: string | boolean;
}
