export class FeriadoAcademico {
    id;
    nombre;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    estado;
    dia;
    mes;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
