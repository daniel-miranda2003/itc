export class AdminParaleloInfo {
  id!: string;
  codigo!: string;
  nombre!: string;
  turno!: string;
  cursoId!: string;
  cursoNombre!: string;
  docenteNombre!: string;
  modalidadNombre!: string;
  programaNombre!: string;
  periodoNombre!: string;
  estudiantesCount!: number;

  constructor(data?: Partial<AdminParaleloInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminHorarioInfo {
  id!: string;
  diaSemana!: string;
  horaInicio!: string;
  horaFin!: string;
  aulaNombre!: string;
  aulaCodigo!: string;
  paraleloId!: string;
  paraleloNombre!: string;
  cursoNombre!: string;

  constructor(data?: Partial<AdminHorarioInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminEstudianteInfo {
  id!: string;
  nombre!: string;
  apellido!: string;
  segundoApellido?: string | null;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  matriculaId!: string;

  constructor(data?: Partial<AdminEstudianteInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminParaleloDetalle {
  paraleloId!: string;
  paraleloNombre!: string;
  paraleloCodigo!: string;
  turno!: string;
  cursoId!: string;
  cursoNombre!: string;
  modalidadNombre!: string;
  programaNombre!: string;
  periodoNombre!: string;
  docenteNombre!: string;
  horarios: AdminHorarioInfo[] = [];
  estudiantes: AdminEstudianteInfo[] = [];
  estudiantesCount!: number;

  constructor(data?: Partial<AdminParaleloDetalle>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminActividadInfo {
  id!: string;
  titulo!: string;
  descripcion?: string | null;
  tipo!: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada!: boolean;
  estado!: boolean;
  docenteId!: string;
  docenteNombre?: string | null;
  paraleloId!: string;
  paraleloNombre!: string;
  creadoEn!: string;
  actualizadoEn!: string;

  constructor(data?: Partial<AdminActividadInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminCalificacionInfo {
  id!: string;
  actividadId!: string;
  estudianteId!: string;
  estudianteNombre!: string;
  estudianteApellido!: string;
  puntaje!: number;
  retroalimentacion?: string | null;
  publicada!: boolean;

  constructor(data?: Partial<AdminCalificacionInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminAsistenciaInfo {
  id!: string;
  estudianteId!: string;
  estudianteNombre!: string;
  estudiantePaterno!: string;
  estudianteMaterno!: string;
  estudianteNombres!: string;
  estudianteImagen?: string | null;
  fecha!: string;
  estadoAsistencia!: string;
  entradaEn?: string | null;
  salidaEn?: string | null;
  justificacion?: string | null;

  constructor(data?: Partial<AdminAsistenciaInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminDiaClaseInfo {
  diaSemana!: string;
  horaInicio!: string;
  horaFin!: string;

  constructor(data?: Partial<AdminDiaClaseInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class AdminPoliticaCalificacionInfo {
  cursoId!: string;
  puntajeMinAprobacion!: number;
  asistenciaMinPct!: number;

  constructor(data?: Partial<AdminPoliticaCalificacionInfo>) {
    if (data) Object.assign(this, data);
  }
}
