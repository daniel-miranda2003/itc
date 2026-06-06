import { db } from "../../config/db";
import { PeriodoAcademico } from "../../modules/periodos-academicos/periodoAcademico.entity";
export class PeriodoAcademicoRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.periodos_academicos.findMany(params);
        return data.map((item) => new PeriodoAcademico(item));
    }
    static async count(where) {
        return this.prisma.periodos_academicos.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.periodos_academicos.findUnique({
            where: { id },
        });
        return data ? new PeriodoAcademico(data) : null;
    }
    static async findByNombre(nombre) {
        const data = await this.prisma.periodos_academicos.findFirst({
            where: { nombre },
        });
        return data ? new PeriodoAcademico(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.periodos_academicos.create({ data });
        return new PeriodoAcademico(result);
    }
    static async update(id, data) {
        const result = await this.prisma.periodos_academicos.update({
            where: { id },
            data,
        });
        return new PeriodoAcademico(result);
    }
    static async delete(id) {
        const result = await this.prisma.periodos_academicos.delete({
            where: { id },
        });
        return new PeriodoAcademico(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.periodos_academicos.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
    static async findActual() {
        const data = await this.prisma.periodos_academicos.findFirst({
            where: { esActual: true, estado: true },
        });
        return data ? new PeriodoAcademico(data) : null;
    }
    static async setAllNotActual() {
        return this.prisma.periodos_academicos.updateMany({
            where: {},
            data: { esActual: false },
        });
    }
}
