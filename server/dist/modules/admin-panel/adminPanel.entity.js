export class AdminParaleloInfo {
    id;
    codigo;
    nombre;
    turno;
    cursoId;
    cursoNombre;
    docenteNombre;
    modalidadNombre;
    programaNombre;
    periodoNombre;
    estudiantesCount;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AdminHorarioInfo {
    id;
    diaSemana;
    horaInicio;
    horaFin;
    aulaNombre;
    aulaCodigo;
    paraleloId;
    paraleloNombre;
    cursoNombre;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AdminEstudianteInfo {
    id;
    nombre;
    apellido;
    segundoApellido;
    ci;
    correo;
    telefono;
    matriculaId;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AdminParaleloDetalle {
    paraleloId;
    paraleloNombre;
    paraleloCodigo;
    turno;
    cursoId;
    cursoNombre;
    modalidadNombre;
    programaNombre;
    periodoNombre;
    docenteNombre;
    horarios = [];
    estudiantes = [];
    estudiantesCount;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AdminActividadInfo {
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
export class AdminCalificacionInfo {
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
export class AdminAsistenciaInfo {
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
export class AdminDiaClaseInfo {
    diaSemana;
    horaInicio;
    horaFin;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AdminPoliticaCalificacionInfo {
    cursoId;
    puntajeMinAprobacion;
    asistenciaMinPct;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
