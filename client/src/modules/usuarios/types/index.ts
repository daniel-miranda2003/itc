export interface Rol {
  id: string;
  nombre: string;
}

export interface Usuario {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: Rol;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPor?: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
}

export interface UsuarioForm {
  id: string;
  correo: string;
  nombreUsuario: string;
  rolId: string;
  estado: boolean;
}

export interface CreateUsuarioRequest {
  correo: string;
  nombreUsuario: string;
  rolId: string;
}

export interface UpdateUsuarioRequest {
  correo: string;
  nombreUsuario: string;
  rolId: string;
  estado: boolean;
}

export interface CreateUsuarioResponse {
  password: string;
}

export interface UsuariosListResponse {
  usuarios: Usuario[];
  total: number;
}

export interface ListParams {
  page: number;
  limit: number;
  search?: string | null;
  sortField?: string;
  sortOrder?: number;
  rolId?: string;
  estado?: string;
}

export interface ServerError {
  path: string;
  message: string;
}

export interface ServerErrors {
  [key: string]: string;
}
