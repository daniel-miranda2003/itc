export class FeriadoAcademico {
  id!: string;
  nombre!: string;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;
  estado!: boolean;
  dia!: number;
  mes!: number;

  constructor(data?: Partial<FeriadoAcademico>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
