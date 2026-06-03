export class AsistenciaInfo {
  id!: string;
  estudianteId!: string;
  estudianteNombre!: string;
  estudiantePaterno!: string;
  estudianteMaterno!: string;
  estudianteNombres!: string;
  estudianteImagen?: string | null;
  fecha!: string;
  estadoAsistencia!: string;
  entradaEn?: string | null;
  salidaEn?: string | null;
  justificacion?: string | null;

  constructor(data?: Partial<AsistenciaInfo>) {
    if (data) Object.assign(this, data);
  }
}

export class DiaClaseInfo {
  diaSemana!: string;
  horaInicio!: string;
  horaFin!: string;

  constructor(data?: Partial<DiaClaseInfo>) {
    if (data) Object.assign(this, data);
  }
}
