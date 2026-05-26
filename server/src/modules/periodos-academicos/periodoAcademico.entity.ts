export class PeriodoAcademico {
  id!: string;
  nombre!: string;
  fechaInicio!: Date;
  fechaFin!: Date;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;
  esActual!: boolean;

  constructor(data?: Partial<PeriodoAcademico>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
