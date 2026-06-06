import { db } from "../../config/db";
import { Programa } from "../../modules/programas/programa.entity";
export class ProgramaRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.programas.findMany(params);
        return data.map((item) => new Programa(item));
    }
    static async count(where) {
        return this.prisma.programas.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.programas.findFirst({
            where: { id },
        });
        return data ? new Programa(data) : null;
    }
    static async findByCodigo(codigo) {
        const data = await this.prisma.programas.findFirst({
            where: { codigo },
        });
        return data ? new Programa(data) : null;
    }
    static async findByNombre(nombre) {
        const data = await this.prisma.programas.findFirst({
            where: { nombre },
        });
        return data ? new Programa(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.programas.create({ data });
        return new Programa(result);
    }
    static async update(id, data) {
        const result = await this.prisma.programas.update({
            where: { id },
            data,
        });
        return new Programa(result);
    }
    static async delete(id) {
        const result = await this.prisma.programas.delete({
            where: { id },
        });
        return new Programa(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.programas.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
