import { db } from "../../config/db";
import { Permiso } from "../../modules/permisos/permiso.entity";
export class PermisoRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.permisos.findMany(params);
        return data.map((item) => new Permiso(item));
    }
    static async count(where) {
        return this.prisma.permisos.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.permisos.findUnique({
            where: { id },
        });
        return data ? new Permiso(data) : null;
    }
    static async findByNombre(nombre) {
        const data = await this.prisma.permisos.findFirst({
            where: { nombre },
        });
        return data ? new Permiso(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.permisos.create({ data });
        return new Permiso(result);
    }
    static async update(id, data) {
        const result = await this.prisma.permisos.update({
            where: { id },
            data,
        });
        return new Permiso(result);
    }
    static async delete(id) {
        const result = await this.prisma.permisos.delete({
            where: { id },
        });
        return new Permiso(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.permisos.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
}
