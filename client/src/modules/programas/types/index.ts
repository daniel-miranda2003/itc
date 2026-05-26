export interface Programa {
  id: string;
  codigo: string;
  nombre: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
}

export interface ProgramaForm {
  id?: string;
  codigo: string;
  nombre: string;
  estado: boolean;
}

export interface ProgramaListResponse {
  programas: Programa[];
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
