export interface UsuarioBasico {
  id: string;
  nombreUsuario: string;
  correo: string;
  imagen?: string | null;
}

export interface EventoAuditoria {
  id: string;
  usuarioId: string | null;
  metodo: string;
  ruta: string;
  accion: string | null;
  ip: string | null;
  agenteUsuario: string | null;
  carga: Record<string, unknown> | null;
  creadoEn: string;
  usuario: UsuarioBasico | null;
}

export interface PaginatedAuditoria {
  eventos: EventoAuditoria[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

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
