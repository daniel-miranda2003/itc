export class Estudiante {
  id!: string;
  apellido!: string;
  segundoApellido!: string;
  nombre!: string;
  ci?: string | null;
  correo?: string | null;
  telefono!: string;
  genero!: string;
  fechaNacimiento?: Date | null;
  lugarNacimiento?: string | null;
  imagen?: string | null;
  codigoQr!: string;
  estado!: boolean;
  appHabilitada!: boolean;
  appContrasenaHash?: string | null;
  appUsuario?: string | null;
  appTokenFcm?: string | null;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;

  constructor(data?: Partial<Estudiante>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}