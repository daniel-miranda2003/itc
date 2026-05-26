export class PeriodoAcademico {
    id;
    nombre;
    fechaInicio;
    fechaFin;
    estado;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    esActual;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
