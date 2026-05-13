export interface User {
  id: string;
  correo: string;
  nombreUsuario: string;
  rol: any;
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
