export class Permiso {
  id!: string;
  nombre!: string;
  descripcion?: string | null;
  modulo?: string | null;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Permiso>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
