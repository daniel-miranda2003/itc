import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class RolRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.rolesFindManyArgs) {
    return this.prisma.roles.findMany(params);
  }

  static async count(where?: Prisma.rolesWhereInput) {
    return this.prisma.roles.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.roles.findUnique({
      where: { id },
      include: {
        permisos: true
      }
    });
  }

  static async findByNombre(nombre: string) {
    return this.prisma.roles.findFirst({
      where: { nombre },
    });
  }

  static async create(data: Prisma.rolesCreateInput) {
    return this.prisma.roles.create({ data });
  }

  static async update(id: string, data: Prisma.rolesUpdateInput) {
    return this.prisma.roles.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.roles.delete({
      where: { id },
    });
  }

  static async updateMany(ids: string[], data: Prisma.rolesUpdateManyArgs["data"]) {
    return this.prisma.roles.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }

  static async syncPermisos(rolId: string, permisoIds: string[]) {
    return this.prisma.roles.update({
      where: { id: rolId },
      data: {
        permisos: {
          set: permisoIds.map(id => ({ id }))
        }
      }
    });
  }
}
