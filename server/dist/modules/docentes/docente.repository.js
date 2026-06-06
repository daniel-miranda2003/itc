import { db } from "../../config/db";
import { Docente } from "../../modules/docentes/docente.entity";
export class DocenteRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.docentes.findMany(params);
        return data.map((item) => new Docente(item));
    }
    static async count(where) {
        return this.prisma.docentes.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.docentes.findFirst({ where: { id } });
        return data ? new Docente(data) : null;
    }
    static async findByCI(ci) {
        const data = await this.prisma.docentes.findFirst({ where: { ci } });
        return data ? new Docente(data) : null;
    }
    static async findByEmail(correo) {
        const data = await this.prisma.docentes.findFirst({ where: { correo } });
        return data ? new Docente(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.docentes.create({ data });
        return new Docente(result);
    }
    static async update(id, data) {
        const result = await this.prisma.docentes.update({ where: { id }, data });
        return new Docente(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.docentes.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
    static async delete(id) {
        const result = await this.prisma.docentes.delete({ where: { id } });
        return new Docente(result);
    }
}
