export class ParaleloInfo {
  id!: string;
  codigo!: string;
  nombre!: string;
  turno!: string;
  cursoId!: string;
  cursoNombre!: string;
  cursoCosto!: string;
  modalidadNombre!: string;
  programaNombre!: string;
  periodoNombre!: string;
  estudiantesCount!: number;
  fechaInicio!: string | null;
  fechaFin!: string | null;

  constructor(data?: Partial<ParaleloInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class HorarioInfo {
  id!: string;
  diaSemana!: string;
  horaInicio!: string;
  horaFin!: string;
  aulaId!: string;
  aulaNombre!: string;
  aulaCodigo!: string;
  paraleloId!: string;
  paraleloNombre!: string;
  paraleloCodigo!: string;
  cursoId!: string;
  cursoNombre!: string;

  constructor(data?: Partial<HorarioInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class EstudianteInfo {
  id!: string;
  nombre!: string;
  apellido!: string;
  segundoApellido?: string | null;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  imagen?: string | null;
  matriculaId!: string;
  fechaMatricula!: Date;

  constructor(data?: Partial<EstudianteInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class HorarioAgrupado {
  diaSemana!: string;
  horarios!: HorarioInfo[];

  constructor(data?: Partial<HorarioAgrupado>) {
    if (data) Object.assign(this, data);
  }
}

export class ActividadConCalificacion {
  actividadId!: string;
  titulo!: string;
  tipo!: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada!: boolean;
  puntaje!: number;
  retroalimentacion?: string | null;

  constructor(data?: Partial<ActividadConCalificacion>) {
    if (data) Object.assign(this, data);
  }
}

export class AsistenciaResumen {
  id!: string;
  fecha!: string;
  estadoAsistencia!: string;
  entradaEn?: string | null;
  salidaEn?: string | null;
  justificacion?: string | null;

  constructor(data?: Partial<AsistenciaResumen>) {
    if (data) Object.assign(this, data);
  }
}

export class EstudianteResumenInfo {
  estudiante!: EstudianteInfo;
  asistencias!: {
    registros: AsistenciaResumen[];
    presentes: number;
    ausentes: number;
    justificados: number;
    total: number;
    pctAsistencia: number;
  };
  calificaciones!: {
    actividades: ActividadConCalificacion[];
    promedio: number;
    totalActividades: number;
  };
  politicas!: { puntajeMinAprobacion: number; asistenciaMinPct: number } | null;
  kpis!: {
    asistenciaPct: number;
    promedioGeneral: number;
    estadoGeneral: string;
    actividadesCompletadas: number;
    actividadesEnTotal: number;
  };

  constructor(data?: Partial<EstudianteResumenInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class DashboardInfo {
  paralelosCount!: number;
  estudiantesCount!: number;
  paralelos!: Array<{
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
  proximasActividades!: Array<{
    id: string;
    titulo: string;
    tipo: string;
    fechaEntrega: string;
    paraleloNombre: string;
    paraleloId: string;
  }>;
  horarioHoy!: Array<{
    horaInicio: string;
    horaFin: string;
    aulaNombre: string;
    aulaCodigo: string;
    paraleloNombre: string;
    cursoNombre: string;
  }>;
  totalActividades!: number;
  totalActividadesPublicadas!: number;
  actividadCountPorTipo!: Array<{ tipo: string; count: number }>;

  constructor(data?: Partial<DashboardInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class ParaleloDetalle {
  paraleloId!: string;
  paraleloNombre!: string;
  paraleloCodigo!: string;
  turno!: string;
  cursoId!: string;
  cursoNombre!: string;
  cursoCosto!: string;
  modalidadNombre!: string;
  programaNombre!: string;
  periodoNombre!: string;
  horarios: HorarioInfo[] = [];
  estudiantes: EstudianteInfo[] = [];
  estudiantesCount!: number;

  constructor(data?: Partial<ParaleloDetalle>) {
    if (data) Object.assign(this, data);
  }
}
