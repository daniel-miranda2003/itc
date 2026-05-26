export class PerfilEntity {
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
  imagen?: string | null;
  rol?: any;

  constructor(data?: Partial<PerfilEntity> & { roles?: any }) {
    if (data) {
      const { roles, ...rest } = data;
      Object.assign(this, rest);
      if (roles) {
        this.rol = roles;
      }
    }
  }
}
