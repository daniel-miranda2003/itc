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

export interface ProgramaPrediccion {
  id: string;
  codigo: string;
  nombre: string;
}

export interface CursoPrediccion {
  id: string;
  nombre: string;
}

export interface ParaleloPrediccion {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  periodoId: string;
  programaId: string;
  periodoNombre: string;
  programaNombre: string;
}

export type NivelRiesgo = "sinRiesgo" | "bajo" | "medio" | "alto" | "critico";

export interface RazonShap {
  feature: string;
  contribucion: number;
}

export interface VariablesPredictoras {
  promedio_notas: number | null;
  tendencia_notas: number | null;
  notas_bajas_pct: number | null;
  desviacion_notas: number | null;
  actividades_entregadas_pct: number | null;
  asistencia_pct: number | null;
  tardanza_pct: number | null;
  ausencias_totales: number | null;
  inasistencias_ultimas_2_semanas: number | null;
  materias_cursadas: number | null;
  turno: number | null;
  tipo_pago: number | null;
  modalidad: number | null;
  materias_perdidas: number | null;
}

export interface TrazabilidadIntervencion {
  id: string;
  alertaId: string;
  notificacionId: string | null;
  canal: string;
  mensaje: string | null;
  enviadoEn: string | null;
  leidoEn: string | null;
  creadoEn: string;
  versionModelo: string;
}

export interface EstadoNotificacion {
  canal: string;
  pushEnviado: boolean;
  enviadoEn: string | null;
  leidoEn: string | null;
}

export interface PrediccionEstudiante {
  id: string;
  estudianteId: string;
  nombreEstudiante: string;
  matricula: string | null;
  curso: string;
  programa: string;
  paralelo: string;
  turno: string;
  modalidad: string;
  tipoPago: string | null;
  puntaje: number;
  riesgo01: number;
  alerta: boolean;
  versionModelo: string;
  umbral: number;
  contaminacion: number;
  razones: RazonShap[] | null;
  variables: VariablesPredictoras | null;
  creadoEn: string;
  notificacion: EstadoNotificacion | null;
  trazabilidad: TrazabilidadIntervencion[];
}

export interface DistribucionCincoNiveles {
  sinRiesgo: number;
  bajo: number;
  medio: number;
  alto: number;
  critico: number;
}

export interface MetricasMotor {
  modeloVersion: string | null;
  fechaUltimaPrediccion: string | null;
  sincronizadoEn: string | null;
  duracionInferencia: number | null;
  contaminacion: number | null;
  umbral: number | null;
  algoritmo: string;
  nEstimators: number;
  totalVariables: number;
  totalPredicciones: number;
  totalAlertas: number;
  distribucionRiesgo: DistribucionCincoNiveles;
  features: string[];
}

export interface CausaPrincipalShap {
  feature: string;
  contribucion: number;
  muestras: number;
}

export interface EstadisticasMotor {
  totalPredicciones: number;
  distribucionRiesgo: DistribucionCincoNiveles;
  causasPrincipales: CausaPrincipalShap[];
  actividadReciente: {
    fecha: string;
    tipo: string;
    descripcion: string;
  }[];
}
