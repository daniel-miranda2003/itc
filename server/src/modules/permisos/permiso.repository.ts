import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Permiso } from "@/modules/permisos/permiso.entity";

export class PermisoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.permisosFindManyArgs) {
    const data = await this.prisma.permisos.findMany(params);
    return data.map((item: any) => new Permiso(item));
  }

  static async count(where?: Prisma.permisosWhereInput) {
    return this.prisma.permisos.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.permisos.findUnique({
      where: { id },
    });
    return data ? new Permiso(data) : null;
  }

  static async findByNombre(nombre: string) {
    const data = await this.prisma.permisos.findFirst({
      where: { nombre },
    });
    return data ? new Permiso(data) : null;
  }

  static async create(data: Prisma.permisosCreateInput) {
    const result = await this.prisma.permisos.create({ data });
    return new Permiso(result);
  }

  static async update(id: string, data: Prisma.permisosUpdateInput) {
    const result = await this.prisma.permisos.update({
      where: { id },
      data,
    });
    return new Permiso(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.permisos.delete({
      where: { id },
    });
    return new Permiso(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.permisosUpdateManyArgs["data"],
  ) {
    return this.prisma.permisos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
