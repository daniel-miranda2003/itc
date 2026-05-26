export class PerfilEntity {
    id;
    correo;
    contrasena;
    correoVerificadoEn;
    estado;
    rolId;
    dosFactorHabilitado;
    dosFactorSecreto;
    dosFactorMetodo;
    tokenRecuperacion;
    tokenRecuperacionExpira;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    nombreUsuario;
    imagen;
    rol;
    constructor(data) {
        if (data) {
            const { roles, ...rest } = data;
            Object.assign(this, rest);
            if (roles) {
                this.rol = roles;
            }
        }
    }
}
