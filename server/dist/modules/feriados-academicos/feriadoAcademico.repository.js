import { db } from "../../config/db";
import { FeriadoAcademico } from "../../modules/feriados-academicos/feriadoAcademico.entity";
export class FeriadoAcademicoRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.feriados_academicos.findMany(params);
        return data.map((item) => new FeriadoAcademico(item));
    }
    static async count(where) {
        return this.prisma.feriados_academicos.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.feriados_academicos.findUnique({
            where: { id },
        });
        return data ? new FeriadoAcademico(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.feriados_academicos.create({ data });
        return new FeriadoAcademico(result);
    }
    static async update(id, data) {
        const result = await this.prisma.feriados_academicos.update({
            where: { id },
            data,
        });
        return new FeriadoAcademico(result);
    }
    static async delete(id) {
        const result = await this.prisma.feriados_academicos.delete({
            where: { id },
        });
        return new FeriadoAcademico(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.feriados_academicos.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
