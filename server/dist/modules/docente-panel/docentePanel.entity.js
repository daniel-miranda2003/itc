export class ParaleloInfo {
    id;
    codigo;
    nombre;
    turno;
    cursoId;
    cursoNombre;
    cursoCosto;
    modalidadNombre;
    programaNombre;
    periodoNombre;
    estudiantesCount;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class HorarioInfo {
    id;
    diaSemana;
    horaInicio;
    horaFin;
    aulaId;
    aulaNombre;
    aulaCodigo;
    paraleloId;
    paraleloNombre;
    paraleloCodigo;
    cursoId;
    cursoNombre;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class EstudianteInfo {
    id;
    nombre;
    apellido;
    segundoApellido;
    ci;
    correo;
    imagen;
    matriculaId;
    fechaMatricula;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class HorarioAgrupado {
    diaSemana;
    horarios;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
