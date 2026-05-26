export class Rol {
    id;
    nombre;
    estado;
    creadoEn;
    actualizadoEn;
    constructor(data) {
        if (data) {
            Object.assign(this, data);
        }
    }
}
