export class Usuario {
  id!: string;
  correo!: string;
  contrasena!: string;
  correoVerificadoEn?: Date | null;
  estado!: boolean;
  rolId!: string;
  dosFactorHabilitado!: boolean;
  dosFactorSecreto?: string | null;
  dosFactorMetodo?: string | null;
  tokenRecuperacion?: string | null;
  tokenRecuperacionExpira?: Date | null;
  creadoPor?: string | null;
  actualizadoPor?: string | null;
  creadoEn!: Date;
  actualizadoEn!: Date;
  nombreUsuario!: string;
  roles!: any;

  constructor(data?: Partial<Usuario>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
