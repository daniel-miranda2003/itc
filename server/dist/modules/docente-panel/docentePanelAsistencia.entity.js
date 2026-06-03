export class AsistenciaInfo {
    id;
    estudianteId;
    estudianteNombre;
    estudiantePaterno;
    estudianteMaterno;
    estudianteNombres;
    estudianteImagen;
    fecha;
    estadoAsistencia;
    entradaEn;
    salidaEn;
    justificacion;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class DiaClaseInfo {
    diaSemana;
    horaInicio;
    horaFin;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
