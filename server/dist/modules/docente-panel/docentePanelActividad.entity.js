export class ActividadInfo {
    id;
    titulo;
    descripcion;
    tipo;
    pesoPct;
    fechaEntrega;
    publicada;
    estado;
    docenteId;
    paraleloId;
    paraleloNombre;
    creadoEn;
    actualizadoEn;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
