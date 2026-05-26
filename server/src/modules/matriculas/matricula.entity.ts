export class Matricula {
  id!: string;
  estudianteId!: string;
  paraleloId!: string;
  fechaMatricula!: Date;
  tipoPago!: string;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Matricula>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
