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
    telefono;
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
export class ActividadConCalificacion {
    actividadId;
    titulo;
    tipo;
    pesoPct;
    fechaEntrega;
    publicada;
    puntaje;
    retroalimentacion;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class AsistenciaResumen {
    id;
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
export class EstudianteResumenInfo {
    estudiante;
    asistencias;
    calificaciones;
    politicas;
    kpis;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class DashboardInfo {
    paralelosCount;
    estudiantesCount;
    paralelos;
    proximasActividades;
    horarioHoy;
    totalActividades;
    totalActividadesPublicadas;
    actividadCountPorTipo;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
export class ParaleloDetalle {
    paraleloId;
    paraleloNombre;
    paraleloCodigo;
    turno;
    cursoId;
    cursoNombre;
    cursoCosto;
    modalidadNombre;
    programaNombre;
    periodoNombre;
    horarios = [];
    estudiantes = [];
    estudiantesCount;
    constructor(data) {
        if (data)
            Object.assign(this, data);
    }
}
