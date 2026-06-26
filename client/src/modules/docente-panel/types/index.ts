export interface ParaleloInfo {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  cursoCosto: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  estudiantesCount: number;
  fechaInicio: string | null;
  fechaFin: string | null;
}

export interface HorarioInfo {
  id: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
  aulaNombre: string;
  aulaCodigo: string;
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  cursoId: string;
  cursoNombre: string;
}

export interface HorarioAgrupado {
  diaSemana: string;
  horarios: HorarioInfo[];
}

export interface EstudianteInfo {
  id: string;
  nombre: string;
  apellido: string;
  segundoApellido?: string | null;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  imagen?: string | null;
  matriculaId: string;
  fechaMatricula: Date;
}

export interface ParaleloDetalle {
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  cursoCosto: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  horarios: HorarioInfo[];
  estudiantes: EstudianteInfo[];
  estudiantesCount: number;
}

export interface ActividadInfo {
  id: string;
  titulo: string;
  descripcion?: string | null;
  tipo: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada: boolean;
  estado: boolean;
  docenteId: string;
  paraleloId: string;
  paraleloNombre: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface AsistenciaInfo {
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

export interface DiaClaseInfo {
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
}

export interface CalificacionInfo {
  id: string;
  actividadId: string;
  estudianteId: string;
  estudianteNombre: string;
  estudianteApellido: string;
  puntaje: number;
  retroalimentacion?: string | null;
  publicada: boolean;
}

export interface PoliticaCalificacionInfo {
  puntajeMinAprobacion: number;
  asistenciaMinPct: number;
}

export interface ActividadConCalificacion {
  actividadId: string;
  titulo: string;
  tipo: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada: boolean;
  puntaje: number;
  retroalimentacion?: string | null;
}

export interface AsistenciaResumen {
  id: string;
  fecha: string;
  estadoAsistencia: string;
  entradaEn?: string | null;
  salidaEn?: string | null;
  justificacion?: string | null;
}

export interface EstudianteResumenInfo {
  estudiante: EstudianteInfo;
  asistencias: {
    registros: AsistenciaResumen[];
    presentes: number;
    ausentes: number;
    justificados: number;
    total: number;
    pctAsistencia: number;
  };
  calificaciones: {
    actividades: ActividadConCalificacion[];
    promedio: number;
    totalActividades: number;
  };
  politicas: PoliticaCalificacionInfo | null;
  kpis: {
    asistenciaPct: number;
    promedioGeneral: number;
    estadoGeneral: string;
    actividadesCompletadas: number;
    actividadesEnTotal: number;
  };
}

export interface DashboardInfo {
  paralelosCount: number;
  estudiantesCount: number;
  paralelos: Array<{
    id: string;
    nombre: string;
    codigo: string;
    turno: string;
    cursoNombre: string;
    modalidadNombre: string;
    programaNombre: string;
    periodoNombre: string;
    estudiantesCount: number;
  }>;
  proximasActividades: Array<{
    id: string;
    titulo: string;
    tipo: string;
    fechaEntrega: string;
    paraleloNombre: string;
    paraleloId: string;
  }>;
  horarioHoy: Array<{
    horaInicio: string;
    horaFin: string;
    aulaNombre: string;
    aulaCodigo: string;
    paraleloNombre: string;
    cursoNombre: string;
  }>;
  totalActividades: number;
  totalActividadesPublicadas: number;
  actividadCountPorTipo: Array<{ tipo: string; count: number }>;
}
