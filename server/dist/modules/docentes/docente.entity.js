export class Docente {
    id;
    apellido;
    segundoApellido;
    nombre;
    ci;
    fechaNacimiento;
    lugarNacimiento;
    telefono;
    genero;
    especialidad;
    correo;
    contrasena;
    estado;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    gradoAcademico;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
