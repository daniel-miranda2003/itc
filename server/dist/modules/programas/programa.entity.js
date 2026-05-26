export class Programa {
    id;
    codigo;
    nombre;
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
