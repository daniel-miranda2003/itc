export interface User {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
  imagen?: string | null;
  tipo: "usuario" | "docente";
  nombre?: string;
  apellido?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface ApiError {
  success: boolean;
  message: string;
  errors?: any;
}
