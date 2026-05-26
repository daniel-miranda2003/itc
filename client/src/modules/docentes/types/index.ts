export interface Docente {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  segundoApellido?: string;
  correo: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimiento?: string;
  fechaNacimientoRaw?: string;
  lugarNacimiento?: string;
  especialidad?: string;
  gradoAcademico?: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPor?: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
}

export interface DocenteForm {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  segundoApellido: string;
  correo: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimientoDate: Date | null;
  lugarNacimiento: string;
  especialidad: string;
  gradoAcademico: string;
  estado: boolean;
}

export interface CreateDocenteRequest {
  ci: string;
  nombre: string;
  apellido: string;
  segundoApellido?: string;
  correo: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimiento: Date | null;
  lugarNacimiento?: string;
  especialidad?: string;
  gradoAcademico?: string;
}

export interface UpdateDocenteRequest extends Partial<CreateDocenteRequest> {
  estado?: boolean;
}

export interface CreateDocenteResponse {
  password: string;
}

export interface DocentesListResponse {
  docentes: Docente[];
  total: number;
}

export interface ListParams {
  page: number;
  limit: number;
  search?: string | null;
  sortField?: string;
  sortOrder?: number;
  estado?: string;
}

export interface ServerError {
  path: string;
  message: string;
}

export interface ServerErrors {
  [key: string]: string;
}
