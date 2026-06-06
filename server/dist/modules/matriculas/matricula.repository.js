import { db } from "../../config/db";
import { Matricula } from "../../modules/matriculas/matricula.entity";
export class MatriculaRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.matriculas.findMany(params);
        return data.map((item) => new Matricula(item));
    }
    static async count(where) {
        return this.prisma.matriculas.count({ where });
    }
    static async findFirst(args) {
        const data = await this.prisma.matriculas.findFirst(args);
        return data ? new Matricula(data) : null;
    }
    static async findUnique(args) {
        const data = await this.prisma.matriculas.findUnique(args);
        return data ? new Matricula(data) : null;
    }
    static async create(args, tx) {
        const client = tx || this.prisma;
        return client.matriculas.create(args);
    }
    static async update(args, tx) {
        const client = tx || this.prisma;
        return client.matriculas.update(args);
    }
    static async updateMany(args) {
        return this.prisma.matriculas.updateMany(args);
    }
    static async delete(args, tx) {
        const client = tx || this.prisma;
        return client.matriculas.delete(args);
    }
    static async findExistingMatricula(estudianteId, paraleloId, tx) {
        const client = tx || this.prisma;
        return client.matriculas.findUnique({
            where: {
                estudianteId_paraleloId: { estudianteId, paraleloId },
            },
        });
    }
    static async transaction(fn) {
        return this.prisma.$transaction(fn);
    }
}
