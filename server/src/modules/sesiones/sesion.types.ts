export interface FiltrosSesion {
  activas?: boolean;
  usuarioId?: string;
  ip?: string;
  desde?: string;
  hasta?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedSesiones {
  sesiones: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
