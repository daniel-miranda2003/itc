import { db } from "../../config/db";
import { Rol } from "../../modules/roles/rol.entity";
export class RolRepository {
    static prisma = db;
    static async findMany(params) {
        const data = await this.prisma.roles.findMany(params);
        return data.map((item) => new Rol(item));
    }
    static async count(where) {
        return this.prisma.roles.count({ where });
    }
    static async findById(id) {
        const data = await this.prisma.roles.findUnique({
            where: { id },
            include: {
                permisos: true,
            },
        });
        return data ? new Rol(data) : null;
    }
    static async findByNombre(nombre) {
        const data = await this.prisma.roles.findFirst({
            where: { nombre },
        });
        return data ? new Rol(data) : null;
    }
    static async create(data) {
        const result = await this.prisma.roles.create({ data });
        return new Rol(result);
    }
    static async update(id, data) {
        const result = await this.prisma.roles.update({
            where: { id },
            data,
        });
        return new Rol(result);
    }
    static async delete(id) {
        const result = await this.prisma.roles.delete({
            where: { id },
        });
        return new Rol(result);
    }
    static async updateMany(ids, data) {
        return this.prisma.roles.updateMany({
            where: { id: { in: ids } },
            data,
        });
    }
    static async syncPermisos(rolId, permisoIds) {
        return this.prisma.roles.update({
            where: { id: rolId },
            data: {
                permisos: {
                    set: permisoIds.map((id) => ({ id })),
                },
            },
        });
    }
}
