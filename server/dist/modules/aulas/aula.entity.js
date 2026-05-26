export class Aula {
    id;
    codigo;
    nombre;
    ubicacion;
    capacidad;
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
