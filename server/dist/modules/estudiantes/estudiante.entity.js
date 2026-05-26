export class Estudiante {
    id;
    apellido;
    segundoApellido;
    nombre;
    ci;
    correo;
    telefono;
    genero;
    fechaNacimiento;
    lugarNacimiento;
    imagen;
    codigoQr;
    estado;
    appHabilitada;
    appContrasenaHash;
    appUsuario;
    appTokenFcm;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
