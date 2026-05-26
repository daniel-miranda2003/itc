export class Usuario {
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
    roles;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
