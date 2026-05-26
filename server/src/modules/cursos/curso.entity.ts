export class Curso {
  id!: string;
  nombre!: string;
  descripcion?: string | null;
  costo!: any;
  fechaInicio!: Date;
  fechaFin?: Date | null;
  estado!: boolean;
  modalidadId!: string;
  programaId!: string;
  periodoId!: string;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;
  modalidades!: any;
  periodos_academicos!: any;
  programas!: any;
  politicas_calificacion?: any | null;

  constructor(data?: Partial<Curso>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
