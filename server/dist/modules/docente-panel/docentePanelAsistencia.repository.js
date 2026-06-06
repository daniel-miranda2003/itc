import { db } from "../../config/db";
export class AsistenciaRepository {
    static async findMany(params) {
        return db.asistencias.findMany(params);
    }
    static async count(where) {
        return db.asistencias.count({ where });
    }
    static async findUnique(where) {
        return db.asistencias.findUnique({ where });
    }
    static async upsert(args) {
        return db.asistencias.upsert(args);
    }
    static async create(data) {
        return db.asistencias.create({ data });
    }
    static async update(where, data) {
        return db.asistencias.update({ where, data });
    }
    static async createMany(data) {
        return db.asistencias.createMany({ data, skipDuplicates: true });
    }
    static async findHorariosByParalelo(paraleloId) {
        return db.horarios_curso.findMany({
            where: { paraleloId },
            select: { diaSemana: true, horaInicio: true, horaFin: true },
        });
    }
    static async findEstudiantesByParalelo(paraleloId) {
        return db.matriculas.findMany({
            where: { paraleloId, estado: true },
            include: {
                estudiantes: {
                    select: {
                        id: true,
                        nombre: true,
                        apellido: true,
                        segundoApellido: true,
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
}
