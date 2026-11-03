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

export interface HorarioInfo {
  id: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
  aulaNombre: string;
  aulaCodigo: string;
}

export interface ParaleloDetalle {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  capacidadMaxima?: number;
  cursoId: string;
  cursoNombre: string;
  descripcion?: string;
  costo: string;
  fechaInicio?: string;
  fechaFin?: string;
  modalidad: string;
  programa: string;
  periodo: string;
  horarios: HorarioInfo[];
  estudiantesCount: number;
}

export interface ActividadDetalle {
  id: string;
  titulo: string;
  descripcion?: string;
  tipo: string;
  pesoPct?: number;
  fechaEntrega?: string;
  publicada: boolean;
  creadoEn: string;
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  cursoId: string;
  cursoNombre: string;
  periodo: string;
  calificacionesCount: number;
}

export interface DocenteResumen {
  totalParalelos: number;
  totalEstudiantes: number;
  totalActividades: number;
  actividadesPublicadas: number;
}

export interface DocenteDetalle {
  docente: Docente;
  resumen: DocenteResumen;
  paralelos: ParaleloDetalle[];
  actividades: ActividadDetalle[];
}
