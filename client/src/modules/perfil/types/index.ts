export interface UserProfile {
  id: string;
  correo: string;
  nombreUsuario: string;
  imagen?: string | null;
  tipo: "usuario" | "docente";
  rol: {
    id: string;
    nombre: string;
    permisos: {
      id: string;
      nombre: string;
      modulo: string;
    }[];
  };
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface UserDevice {
  navegador: string;
  sistemaOperativo: string;
  ip: string;
  ultimoAcceso: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  nombreUsuario: string;
  correo: string;
}
