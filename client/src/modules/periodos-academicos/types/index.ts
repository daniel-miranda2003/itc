export interface PeriodoAcademico {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaInicioRaw?: string;
  fechaFin: string;
  fechaFinRaw?: string;
  esActual: boolean;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
}

export interface PeriodoAcademicoForm {
  id?: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  estado: boolean;
}

export interface PeriodoAcademicoListResponse {
  periodos: PeriodoAcademico[];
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
