export class Permiso {
    id;
    nombre;
    descripcion;
    modulo;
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
