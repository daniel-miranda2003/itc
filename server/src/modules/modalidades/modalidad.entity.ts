export class Modalidad {
  id!: string;
  nombre!: string;
  duracionMeses!: number;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Modalidad>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
