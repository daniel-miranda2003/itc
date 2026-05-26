export interface ParaleloInfo {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  cursoCosto: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  estudiantesCount: number;
}

export interface HorarioInfo {
  id: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
  aulaNombre: string;
  aulaCodigo: string;
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  cursoId: string;
  cursoNombre: string;
}

export interface HorarioAgrupado {
  diaSemana: string;
  horarios: HorarioInfo[];
}

export interface EstudianteInfo {
  id: string;
  nombre: string;
  apellido: string;
  segundoApellido?: string | null;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  imagen?: string | null;
  matriculaId: string;
  fechaMatricula: Date;
}

export interface ParaleloDetalle {
  paraleloId: string;
  paraleloNombre: string;
  paraleloCodigo: string;
  turno: string;
  cursoId: string;
  cursoNombre: string;
  cursoCosto: string;
  modalidadNombre: string;
  programaNombre: string;
  periodoNombre: string;
  horarios: HorarioInfo[];
  estudiantes: EstudianteInfo[];
  estudiantesCount: number;
}
