export class Programa {
  id!: string;
  codigo!: string;
  nombre!: string;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Programa>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
