export interface Periodo {
  id: string;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  esActual: boolean;
  estado: boolean;
}

export interface KpiData {
  totalEstudiantes: number;
  tasaAsistencia: number;
  promedioCalificaciones: number;
  estudiantesEnRiesgo: number;
  nuevasMatriculas: number;
  paralelosActivos: number;
  tasaAprobacion: number;
  actividadesPendientes: number;
  deltaEstudiantes: number;
  deltaAsistencia: number;
  deltaAprobacion: number;
}

export interface DatosAsistenciaSemanal {
  semana: string;
  presente: number;
  tarde: number;
  ausente: number;
  licencia: number;
}

export interface DatosRiesgo {
  sinRiesgo: number;
  enRiesgo: number;
  sinPrediccion: number;
}

export interface DatosRendimientoPorPrograma {
  programa: string;
  promedio: number;
  totalEstudiantes: number;
}

export interface DatosMatriculaPorPeriodo {
  periodo: string;
  activas: number;
  bajas: number;
}

export interface AlertaDesercion {
  id: string;
  estudianteId: string;
  nombreEstudiante: string;
  paralelo: string;
  curso: string;
  riesgo01: number;
  creadoEn: string;
}

export interface EventoAuditoria {
  id: string;
  metodo: string;
  accion: string | null;
  nombreUsuario: string | null;
  creadoEn: string;
}
