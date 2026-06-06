import { db } from "../../config/db";
import { Modalidad } from "../../modules/modalidades/modalidad.entity";
export class ModalidadRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.modalidades.findMany(params);
        return data.map((item) => new Modalidad(item));
    }
    static async count(where) {
        return this.prisma.modalidades.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.modalidades.findUnique({
            where: { id },
        });
        return data ? new Modalidad(data) : null;
    }
    static async findByNombre(nombre) {
        const data = await this.prisma.modalidades.findFirst({
            where: { nombre },
        });
        return data ? new Modalidad(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.modalidades.create({ data });
        return new Modalidad(result);
    }
    static async update(id, data) {
        const result = await this.prisma.modalidades.update({
            where: { id },
            data,
        });
        return new Modalidad(result);
    }
    static async delete(id) {
        const result = await this.prisma.modalidades.delete({
            where: { id },
        });
        return new Modalidad(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.modalidades.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
