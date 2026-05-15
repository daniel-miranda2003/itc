import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class PermisoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.permisosFindManyArgs) {
    return this.prisma.permisos.findMany(params);
  }

  static async count(where?: Prisma.permisosWhereInput) {
    return this.prisma.permisos.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.permisos.findUnique({
      where: { id },
    });
  }

  static async findByNombre(nombre: string) {
    return this.prisma.permisos.findFirst({
      where: { nombre },
    });
  }

  static async create(data: Prisma.permisosCreateInput) {
    return this.prisma.permisos.create({ data });
  }

  static async update(id: string, data: Prisma.permisosUpdateInput) {
    return this.prisma.permisos.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.permisos.delete({
      where: { id },
    });
  }

  static async updateMany(ids: string[], data: Prisma.permisosUpdateManyArgs["data"]) {
    return this.prisma.permisos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
