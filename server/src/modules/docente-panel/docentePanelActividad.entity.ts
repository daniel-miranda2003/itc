export class ActividadInfo {
  id!: string;
  titulo!: string;
  descripcion?: string | null;
  tipo!: string;
  pesoPct?: number | null;
  fechaEntrega?: string | null;
  publicada!: boolean;
  estado!: boolean;
  docenteId!: string;
  paraleloId!: string;
  paraleloNombre!: string;
  creadoEn!: string;
  actualizadoEn!: string;

  constructor(data?: Partial<ActividadInfo>) {
    if (data) Object.assign(this, data);
  }
}
