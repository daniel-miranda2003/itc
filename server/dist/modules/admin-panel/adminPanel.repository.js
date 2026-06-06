import { db } from "../../config/db";
export class AdminPanelRepository {
    static async findAllParalelos() {
        return db.paralelos.findMany({
            where: { estado: true },
            include: {
                cursos: {
                    include: {
                        modalidades: { select: { nombre: true } },
                        programas: { select: { nombre: true } },
                        periodos_academicos: { select: { nombre: true } },
                    },
                },
                docentes: { select: { nombre: true, apellido: true } },
                _count: { select: { matriculas: { where: { estado: true } } } },
            },
            orderBy: [{ cursos: { nombre: "asc" } }, { nombre: "asc" }],
        });
    }
    static async findParaleloById(paraleloId) {
        return db.paralelos.findUnique({
            where: { id: paraleloId },
            include: {
                cursos: {
                    include: {
                        modalidades: { select: { nombre: true } },
                        programas: { select: { nombre: true } },
                        periodos_academicos: { select: { nombre: true } },
                    },
                },
                docentes: { select: { nombre: true, apellido: true } },
            },
        });
    }
    static async findHorariosByParaleloId(paraleloId) {
        return db.horarios_curso.findMany({
            where: { paraleloId },
            include: {
                aulas: { select: { id: true, nombre: true, codigo: true } },
            },
            orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
        });
    }
    static async findEstudiantesByParaleloId(paraleloId) {
        return db.matriculas.findMany({
            where: { paraleloId, estado: true },
            include: {
                estudiantes: {
                    select: {
                        id: true,
                        nombre: true,
                        apellido: true,
                        segundoApellido: true,
                        ci: true,
                        correo: true,
                        telefono: true,
                        imagen: true,
                    },
                },
            },
            orderBy: [
                { estudiantes: { apellido: "asc" } },
                { estudiantes: { nombre: "asc" } },
            ],
        });
    }
    static async findActividadesByParaleloId(paraleloId) {
        return db.actividades.findMany({
            where: { paraleloId, estado: true },
            include: { paralelos: { select: { nombre: true } } },
            orderBy: { creadoEn: "desc" },
        });
    }
    static async findActividadById(id) {
        return db.actividades.findUnique({
            where: { id },
            include: { paralelos: true },
        });
    }
    static async createActividad(data) {
        return db.actividades.create({ data });
    }
    static async updateActividad(id, data) {
        return db.actividades.update({ where: { id }, data });
    }
    static async findCalificacionesByActividadId(actividadId) {
        return db.calificaciones.findMany({
            where: { actividadId },
            include: {
                estudiantes: {
                    select: { id: true, nombre: true, apellido: true, segundoApellido: true },
                },
            },
            orderBy: [{ estudiantes: { apellido: "asc" } }, { estudiantes: { nombre: "asc" } }],
        });
    }
    static async upsertCalificacion(where, create, update) {
        return db.calificaciones.upsert({ where, create, update });
    }
    static async updateManyCalificaciones(where, data) {
        return db.calificaciones.updateMany({ where, data });
    }
    static async findAsistenciasByParaleloId(paraleloId, fecha) {
        const where = { paraleloId };
        if (fecha) {
            where.fecha = new Date(fecha + "T00:00:00");
        }
        return db.asistencias.findMany({
            where,
            include: {
                estudiantes: {
                    select: { id: true, nombre: true, apellido: true, segundoApellido: true, imagen: true },
                },
            },
            orderBy: [{ estudiantes: { apellido: "asc" } }, { estudiantes: { nombre: "asc" } }],
        });
    }
    static async upsertAsistencia(where, create, update) {
        return db.asistencias.upsert({ where, create, update });
    }
    static async findDiasClaseByParaleloId(paraleloId) {
        return db.horarios_curso.findMany({
            where: { paraleloId },
            select: { diaSemana: true, horaInicio: true, horaFin: true },
        });
    }
    static async findPoliticasByCursoId(cursoId) {
        return db.politicas_calificacion.findUnique({ where: { cursoId } });
    }
    static async upsertPoliticas(where, create, update) {
        return db.politicas_calificacion.upsert({ where, create, update });
    }
    static async findMatriculasByParalelo(paraleloId) {
        return db.matriculas.findMany({
            where: { paraleloId, estado: true },
            include: {
                estudiantes: {
                    select: { id: true, nombre: true, apellido: true, segundoApellido: true, imagen: true },
                },
            },
            orderBy: [{ estudiantes: { apellido: "asc" } }, { estudiantes: { nombre: "asc" } }],
        });
    }
}
