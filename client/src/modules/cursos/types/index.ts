export interface Curso {
  id: string;
  nombre: string;
  descripcion?: string;
  costo: number;
  fechaInicio: string;
  fechaInicioRaw?: string;
  fechaFin: string;
  fechaFinRaw?: string;
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
  modalidad: { id: string; nombre: string };
  programa: { id: string; nombre: string };
  periodo: { id: string; nombre: string };
  docente: {
    id: string;
    nombre: string;
    apellido: string;
    ci?: string;
    especialidad?: string;
    correo?: string;
  };
  paralelos: Paralelo[];
  paralelo?: string;
  turno?: string;
  horarios?: Horario[];
  politicaCalificacion?: PoliticaCalificacion;
}

export interface Paralelo {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  capacidadMaxima: number;
  docente: {
    id: string;
    nombre: string;
    apellido: string;
    ci?: string;
    especialidad?: string;
    correo?: string;
  };
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  cursoId: string;
  horarios: Horario[];
}

export interface Horario {
  id?: string;
  paraleloId?: string;
  aulaId: string;
  aula?: { id: string; codigo: string; nombre: string; capacidad?: number };
  diaSemana:
    | "LUNES"
    | "MARTES"
    | "MIERCOLES"
    | "JUEVES"
    | "VIERNES"
    | "SABADO"
    | "DOMINGO";
  horaInicio: string;
  horaFin: string;
}

export interface PoliticaCalificacion {
  id?: string;
  puntajeMinAprobacion: number;
  asistenciaMinPct: number;
}

export interface ParaleloForm {
  id?: string;
  codigo: string;
  nombre: string;
  turno: string;
  capacidadMaxima: number;
  docenteId: string;
  docenteSearch?: string;
  horarios: HorarioForm[];
  estado?: boolean;
}

export interface CursoForm {
  id?: string;
  nombre: string;
  descripcion: string;
  costo: number;
  fechaInicio: Date | null;
  fechaFin: Date | null;
  modalidadId: string;
  programaId: string;
  periodoId: string;
  docenteId: string;
  docenteSearch: string;
  estado: boolean;
  paralelos: ParaleloForm[];
  politicaCalificacion: PoliticaCalificacion;
}

export interface HorarioForm {
  id?: string;
  aulaId: string;
  diaSemana:
    | "LUNES"
    | "MARTES"
    | "MIERCOLES"
    | "JUEVES"
    | "VIERNES"
    | "SABADO"
    | "DOMINGO";
  horaInicio: string;
  horaFin: string;
}

export interface AulaDisponibilidad {
  id: string;
  codigo: string;
  nombre: string;
  capacidad?: number;
  ubicacion?: string;
  disponible: boolean;
  cursoOcupante?: {
    nombre: string;
    paralelo: string;
    docente: string;
    horaInicio: string;
    horaFin: string;
  } | null;
}

export interface CursosListResponse {
  cursos: Curso[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListParams {
  page: number;
  limit: number;
  search?: string | null;
  sortField?: string;
  sortOrder?: number;
  docenteId?: string;
  periodoId?: string;
  programaId?: string;
  modalidadId?: string;
  estado?: string;
}

export interface ServerError {
  path: string;
  message: string;
}

export interface ServerErrors {
  [key: string]: string;
}

export interface SelectOption {
  id: string;
  nombre: string;
  codigo?: string;
}
