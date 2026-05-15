export interface Aula {
  id: string;
  codigo: string;
  nombre: string;
  ubicacion?: string | null;
  capacidad?: number | null;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface AulaForm {
  id?: string;
  codigo: string;
  nombre: string;
  ubicacion: string;
  capacidad: number | null;
  estado: boolean;
}

export interface AulaListResponse {
  aulas: Aula[];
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
