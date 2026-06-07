export interface AdminParaleloInfo {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  docenteNombre: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  estudiantesCount: number;
}

export interface AdminHorarioInfo {
  id: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaNombre: string;
  aulaCodigo: string;
  paraleloId: string;
  paraleloNombre: string;
  cursoNombre: string;
}

export interface AdminEstudianteInfo {
  id: string;
  nombre: string;
  apellido: string;
  segundoApellido?: string | null;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  matriculaId: string;
}

export interface AdminParaleloDetalle {
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  docenteNombre: string;
  horarios: AdminHorarioInfo[];
  estudiantes: AdminEstudianteInfo[];
  estudiantesCount: number;
}

export interface AdminActividadInfo {
  id: string;
  titulo: string;
  descripcion?: string | null;
  tipo: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada: boolean;
  estado: boolean;
  docenteId: string;
  docenteNombre?: string | null;
  paraleloId: string;
  paraleloNombre: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface AdminCalificacionInfo {
  id: string;
  actividadId: string;
  estudianteId: string;
  estudianteNombre: string;
  estudianteApellido: string;
  puntaje: number;
  retroalimentacion?: string | null;
  publicada: boolean;
}

export interface AdminAsistenciaInfo {
  id: string;
  estudianteId: string;
  estudianteNombre: string;
  estudiantePaterno: string;
  estudianteMaterno: string;
  estudianteNombres: string;
  estudianteImagen?: string | null;
  fecha: string;
  estadoAsistencia: string;
  entradaEn?: string | null;
  salidaEn?: string | null;
  justificacion?: string | null;
}

export interface AdminPoliticaCalificacionInfo {
  cursoId: string;
  puntajeMinAprobacion: number;
  asistenciaMinPct: number;
}
