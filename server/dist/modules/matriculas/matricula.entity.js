export class Matricula {
    id;
    estudianteId;
    paraleloId;
    fechaMatricula;
    tipoPago;
    estado;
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
