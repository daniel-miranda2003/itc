export interface Estudiante {
  id: string;
  apellido: string;
  segundoApellido: string;
  nombre: string;
  ci?: string;
  correo?: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimiento?: string;
  fechaNacimientoRaw?: string;
  lugarNacimiento?: string;
  imagen?: string;
  codigoQr: string;
  estado: boolean;
  appHabilitada: boolean;
  appUsuario?: string;
  creadoPor?: string;
  actualizadoPor?: string;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: { id: string; nombreUsuario: string };
  actualizadoPorUser?: { id: string; nombreUsuario: string };
  contactos?: ContactoEstudiante[];
  matriculas?: MatriculaEstudiante[];
}

export interface ContactoEstudiante {
  id: string;
  estudianteId: string;
  nombreCompleto: string;
  relacion: string;
  telefono: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface MatriculaEstudiante {
  id: string;
  estudianteId: string;
  paraleloId: string;
  fechaMatricula: string;
  fechaMatriculaRaw?: string;
  tipoPago: "CONTADO" | "MENSUAL";
  estado: boolean;
  creadoEn: string;
  actualizadoEn: string;
  paralelo?: ParaleloMatricula;
}

export interface ParaleloMatricula {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  capacidadMaxima?: number;
  estado: boolean;
  cursoId: string;
  docenteId: string;
  docente?: { id: string; nombre: string; apellido: string };
  docentes?: { id: string; nombre: string; apellido: string };
  cursos?: { id: string; nombre: string };
  horarios?: HorarioMatricula[];
  horarios_curso?: HorarioMatricula[];
}

export interface HorarioMatricula {
  id: string;
  aulaId: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  paraleloId: string;
  aula?: { id: string; codigo: string; nombre: string; capacidad?: number };
  aulas?: { id: string; codigo: string; nombre: string; capacidad?: number };
}

export interface UpdateEstudianteRequest {
  apellido?: string;
  segundoApellido?: string;
  nombre?: string;
  ci?: string;
  correo?: string;
  telefono?: string;
  genero?: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimiento?: Date | string;
  lugarNacimiento?: string;
  imagen?: string;
  estado?: boolean;
  appHabilitada?: boolean;
}

export interface ServerError {
  path: string;
  message: string;
}
