export interface UserProfile {
  id: string;
  correo: string;
  nombreUsuario: string;
  permisos: string[];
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
  nombre?: string;
  apellido?: string;
  segundoApellido?: string | null;
  ci?: string;
  fechaNacimiento?: string | null;
  fechaNacimientoRaw?: string | null;
  lugarNacimiento?: string | null;
  telefono?: string;
  genero?: string;
  especialidad?: string | null;
  gradoAcademico?: string | null;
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
  nombreUsuario?: string;
  correo?: string;
  nombre?: string;
  apellido?: string;
  segundoApellido?: string;
  ci?: string;
  fechaNacimiento?: string | null;
  lugarNacimiento?: string;
  telefono?: string;
  genero?: string;
  especialidad?: string;
  gradoAcademico?: string;
}
