export interface UsuarioBasico {
  id: string;
  nombreUsuario: string;
  correo: string;
  imagen?: string | null;
}

export interface UsuarioConRol extends UsuarioBasico {
  roles: { id: string; nombre: string };
}

export interface Sesion {
  id: string;
  usuarioId: string;
  ip: string | null;
  agenteUsuario: string | null;
  iniciadaEn: string;
  finalizadaEn: string | null;
  creadoEn: string;
  actualizadoEn?: string;
  usuario: UsuarioBasico | UsuarioConRol;
}

export interface PaginatedSesiones {
  sesiones: Sesion[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FiltrosSesion {
  activas?: boolean;
  usuarioId?: string;
  ip?: string;
  desde?: string;
  hasta?: string;
  page?: number;
  limit?: number;
}
