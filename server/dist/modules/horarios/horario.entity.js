export class HorarioCurso {
    id;
    aulaId;
    diaSemana;
    horaInicio;
    horaFin;
    creadoEn;
    actualizadoEn;
    paraleloId;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
