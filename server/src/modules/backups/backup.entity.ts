export class Backup {
  id!: string;
  nombre!: string;
  tipo!: string;
  tamano!: bigint;
  ruta!: string;
  comprimido!: boolean;
  estado!: string;
  errorMensaje!: string | null;
  tablas!: number;
  creadoEn!: Date;
  actualizadoEn!: Date;
  creadoPor!: string | null;

  constructor(data?: Partial<Backup>) {
    if (data) Object.assign(this, data);
  }
}
