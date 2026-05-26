export class Curso {
    id;
    nombre;
    descripcion;
    costo;
    fechaInicio;
    fechaFin;
    estado;
    modalidadId;
    programaId;
    periodoId;
    creadoPor;
    actualizadoPor;
    creadoEn;
    actualizadoEn;
    modalidades;
    periodos_academicos;
    programas;
    politicas_calificacion;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
