export class CalificacionInfo {
  id!: string;
  actividadId!: string;
  estudianteId!: string;
  estudianteNombre!: string;
  estudianteApellido!: string;
  puntaje!: number;
  retroalimentacion?: string | null;
  publicada!: boolean;

  constructor(data?: Partial<CalificacionInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class PoliticaCalificacionInfo {
  puntajeMinAprobacion!: number;
  asistenciaMinPct!: number;

  constructor(data?: Partial<PoliticaCalificacionInfo>) {
    if (data) Object.assign(this, data);
  }
}
