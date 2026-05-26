export class Aula {
  id!: string;
  codigo!: string;
  nombre!: string;
  ubicacion?: string | null;
  capacidad?: number | null;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Aula>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
