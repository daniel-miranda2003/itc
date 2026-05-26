export class Rol {
  id!: string;
  nombre!: string;
  estado!: boolean;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Rol>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
