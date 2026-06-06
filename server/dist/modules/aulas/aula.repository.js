import { db } from "../../config/db";
import { Aula } from "../../modules/aulas/aula.entity";
export class AulaRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.aulas.findMany(params);
        return data.map((item) => new Aula(item));
    }
    static async count(where) {
        return this.prisma.aulas.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.aulas.findFirst({
            where: { id },
        });
        return data ? new Aula(data) : null;
    }
    static async findByCodigo(codigo) {
        const data = await this.prisma.aulas.findFirst({
            where: { codigo },
        });
        return data ? new Aula(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.aulas.create({ data });
        return new Aula(result);
    }
    static async update(id, data) {
        const result = await this.prisma.aulas.update({
            where: { id },
            data,
        });
        return new Aula(result);
    }
    static async delete(id) {
        const result = await this.prisma.aulas.delete({
            where: { id },
        });
        return new Aula(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.aulas.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
