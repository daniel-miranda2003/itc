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
