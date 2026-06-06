export interface FiltrosAuditoria {
  metodo?: string;
  accion?: string;
  usuarioId?: string;
  ruta?: string;
  desde?: string;
  hasta?: string;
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
