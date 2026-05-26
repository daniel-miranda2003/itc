export class HorarioCurso {
  id!: string;
  aulaId!: string;
  diaSemana!: string;
  horaInicio!: string;
  horaFin!: string;
  creadoEn!: Date;
  actualizadoEn!: Date;
  paraleloId!: string;

  constructor(data?: Partial<HorarioCurso>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
