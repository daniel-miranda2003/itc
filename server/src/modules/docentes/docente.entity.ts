export class Docente {
  id!: string;
  apellido!: string;
  segundoApellido?: string | null;
  nombre!: string;
  ci!: string;
  fechaNacimiento?: Date | null;
  lugarNacimiento?: string | null;
  telefono!: string;
  genero!: string;
  especialidad?: string | null;
  correo?: string | null;
  contrasena?: string | null;
  estado!: boolean;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;
  gradoAcademico?: string | null;

  constructor(data?: Partial<Docente>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
