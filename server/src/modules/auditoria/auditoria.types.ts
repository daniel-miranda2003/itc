export interface FiltrosAuditoria {
  metodo?: string;
  accion?: string;
  usuarioId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedAuditoria {
  eventos: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
