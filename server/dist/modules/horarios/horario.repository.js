import { db } from "../../config/db";
import { HorarioCurso } from "../../modules/horarios/horario.entity";
export class HorarioRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.horarios_curso.findMany(params);
        return data.map((item) => new HorarioCurso(item));
    }
    static async count(where) {
        return this.prisma.horarios_curso.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.horarios_curso.findUnique({
            where: { id },
        });
        return data ? new HorarioCurso(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.horarios_curso.create({ data });
        return new HorarioCurso(result);
    }
    static async update(id, data) {
        const result = await this.prisma.horarios_curso.update({
            where: { id },
            data,
        });
        return new HorarioCurso(result);
    }
    static async delete(id) {
        const result = await this.prisma.horarios_curso.delete({
            where: { id },
        });
        return new HorarioCurso(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.horarios_curso.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
