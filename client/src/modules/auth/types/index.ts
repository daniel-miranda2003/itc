export interface User {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
  permisos: string[];
  imagen?: string | null;
  tipo: "usuario" | "docente";
  nombre?: string;
  apellido?: string;
  dosFactorHabilitado?: boolean;
  dosFactorMetodo?: string | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: User;
  requiereMfa?: boolean;
  requiereSetup?: boolean;
  tokenTemporal?: string;
}

export interface MfaEstado {
  habilitado: boolean;
  metodo: string | null;
  correo: string;
}

export interface ApiError {
  success: boolean;
  message: string;
  errors?: any;
}
