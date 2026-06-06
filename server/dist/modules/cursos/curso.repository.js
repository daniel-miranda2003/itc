import { db } from "../../config/db";
import { Curso } from "../../modules/cursos/curso.entity";
export class CursoRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.cursos.findMany(params);
        return data.map((item) => new Curso(item));
    }
    static async count(where) {
        return this.prisma.cursos.count({ where });
    }
    static async findFirst(args) {
        const data = await this.prisma.cursos.findFirst(args);
        return data ? new Curso(data) : null;
    }
    static async findUnique(args) {
        const data = await this.prisma.cursos.findUnique(args);
        return data ? new Curso(data) : null;
    }
    static async create(args, tx) {
        const client = tx || this.prisma;
        const result = await client.cursos.create(args);
        return new Curso(result);
    }
    static async update(args, tx) {
        const client = tx || this.prisma;
        const result = await client.cursos.update(args);
        return new Curso(result);
    }
    static async updateMany(args) {
        return this.prisma.cursos.updateMany(args);
    }
    static async createParalelo(args, tx) {
        const client = tx || this.prisma;
        const result = await client.paralelos.create(args);
        return new Curso(result);
    }
    static async updateParalelo(args, tx) {
        const client = tx || this.prisma;
        const result = await client.paralelos.update(args);
        return new Curso(result);
    }
    static async upsertPolitica(args, tx) {
        const client = tx || this.prisma;
        return client.politicas_calificacion.upsert(args);
    }
    static async findManyHorarios(args, tx) {
        const client = tx || this.prisma;
        return client.horarios_curso.findMany(args);
    }
    static async createHorario(args, tx) {
        const client = tx || this.prisma;
        return client.horarios_curso.create(args);
    }
    static async updateHorario(args, tx) {
        const client = tx || this.prisma;
        return client.horarios_curso.update(args);
    }
    static async deleteHorario(args, tx) {
        const client = tx || this.prisma;
        return client.horarios_curso.delete(args);
    }
    static async deleteManyHorarios(args, tx) {
        const client = tx || this.prisma;
        return client.horarios_curso.deleteMany(args);
    }
    static async findManyParalelos(args, tx) {
        const client = tx || this.prisma;
        return client.paralelos.findMany(args);
    }
    static async deleteParalelo(args, tx) {
        const client = tx || this.prisma;
        return client.paralelos.delete(args);
    }
    static async transaction(fn) {
        return this.prisma.$transaction(fn);
    }
}
