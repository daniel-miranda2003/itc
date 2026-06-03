export class CalificacionInfo {
    id;
    actividadId;
    estudianteId;
    estudianteNombre;
    estudianteApellido;
    puntaje;
    retroalimentacion;
    publicada;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class PoliticaCalificacionInfo {
    puntajeMinAprobacion;
    asistenciaMinPct;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
