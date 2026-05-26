export interface FeriadoAcademico {
  id: string;
  mes: number;
  dia: number;
  nombre: string;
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

export interface FeriadoAcademicoForm {
  id?: string;
  mes: number;
  dia: number;
  nombre: string;
  estado: boolean;
}

export interface FeriadoAcademicoListResponse {
  feriados: FeriadoAcademico[];
  total: number;
}

export interface ListParams {
  page: number;
  limit: number;
  search?: string | null;
  sortField?: string;
  sortOrder?: number;
  estado?: string;
}
