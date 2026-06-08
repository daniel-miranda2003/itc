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
  creadoEn: string;
  actualizadoEn: string;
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
  cursos?: CursoMatricula;
  horarios?: HorarioMatricula[];
}

export interface CursoMatricula {
  id: string;
  nombre: string;
  costo: number;
  fechaInicio: string;
  fechaFin?: string;
  programas?: { id: string; nombre: string; codigo: string };
  periodos_academicos?: { id: string; nombre: string };
  modalidades?: { id: string; nombre: string };
}

export interface HorarioMatricula {
  id: string;
  aulaId: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  paraleloId: string;
  creadoEn: string;
  actualizadoEn: string;
  aula?: { id: string; codigo: string; nombre: string; capacidad?: number };
}

export const DEPARTAMENTOS_BOLIVIA = [
  { value: "La Paz", label: "La Paz" },
  { value: "Cochabamba", label: "Cochabamba" },
  { value: "Santa Cruz", label: "Santa Cruz" },
  { value: "Oruro", label: "Oruro" },
  { value: "Potosí", label: "Potosí" },
  { value: "Tarija", label: "Tarija" },
  { value: "Chuquisaca", label: "Chuquisaca" },
  { value: "Beni", label: "Beni" },
  { value: "Pando", label: "Pando" },
  { value: "Otro", label: "Otro (Extranjero)" },
];

export interface EstudianteForm {
  apellido: string;
  segundoApellido: string;
  nombre: string;
  ci: string;
  correo: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimientoDate: Date | null;
  departamentoNacimiento: string;
  lugarNacimientoCustom: string;
  imagen: File | null;
  imagenPreview: string;
}

export interface ContactoForm {
  id?: string;
  nombreCompleto: string;
  relacion: string;
  telefono: string;
}

export interface MatriculaForm {
  cursoId: string;
  paraleloId: string;
  tipoPago: "CONTADO" | "MENSUAL";
}

export interface CreateEstudianteRequest {
  apellido: string;
  segundoApellido: string;
  nombre: string;
  ci?: string;
  correo?: string;
  telefono: string;
  genero: "MASCULINO" | "FEMENINO" | "OTRO";
  fechaNacimiento?: Date | null;
  lugarNacimiento?: string;
  imagen?: string;
}

export interface CreateContactoRequest {
  nombreCompleto: string;
  relacion: string;
  telefono: string;
}

export interface CreateMatriculaRequest {
  estudianteId?: string;
  estudiante?: CreateEstudianteRequest;
  contactos?: CreateContactoRequest[];
  paraleloId: string;
  tipoPago: "CONTADO" | "MENSUAL";
}

export interface MatriculaResponse {
  id: string;
  estudiante: Estudiante;
  paralelo: ParaleloMatricula;
  contactos: ContactoEstudiante[];
  curso: CursoMatricula;
  docente: { id: string; nombre: string; apellido: string };
  horarios: HorarioMatricula[];
  tipoPago: "CONTADO" | "MENSUAL";
  fechaMatricula: string;
  fechaMatriculaRaw?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ServerError {
  path: string;
  message: string;
}

export interface ServerErrors {
  [key: string]: string;
}

export interface ProgramaSelect {
  id: string;
  nombre: string;
  codigo: string;
}

export interface CursoSelect {
  id: string;
  nombre: string;
  costo: number | string;
  fechaInicio?: string;
  fechaInicioRaw?: string;
  fechaFin?: string;
  fechaFinRaw?: string;
  periodoId: string;
  programaId: string;
  modalidadId?: string;
  periodos_academicos?: { id: string; nombre: string };
  programas?: { id: string; nombre: string; codigo: string };
  modalidades?: { id: string; nombre: string };
}

export interface ParaleloSelect {
  id: string;
  codigo: string;
  nombre: string;
  turno: string;
  capacidadMaxima?: number;
  cursoId: string;
  docente?: { id: string; nombre: string; apellido: string };
  matriculasCount?: number;
  horarios?: HorarioMatricula[];
}

export interface ValidationResult {
  valid: boolean;
  message: string;
}
