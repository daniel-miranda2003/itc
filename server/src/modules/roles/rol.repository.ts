import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Rol } from "@/modules/roles/rol.entity";

export class RolRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.rolesFindManyArgs) {
    const data = await this.prisma.roles.findMany(params);
    return data.map((item: any) => new Rol(item));
  }

  static async count(where?: Prisma.rolesWhereInput) {
    return this.prisma.roles.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.roles.findUnique({
      where: { id },
      include: {
        permisos: true,
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return data ? new Rol(data) : null;
  }

  static async findByNombre(nombre: string) {
    const data = await this.prisma.roles.findFirst({
      where: { nombre },
    });
    return data ? new Rol(data) : null;
  }

  static async create(data: Prisma.rolesCreateInput) {
    const result = await this.prisma.roles.create({ data });
    return new Rol(result);
  }

  static async update(id: string, data: Prisma.rolesUpdateInput) {
    const result = await this.prisma.roles.update({
      where: { id },
      data,
    });
    return new Rol(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.roles.delete({
      where: { id },
    });
    return new Rol(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.rolesUpdateManyArgs["data"],
  ) {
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
          set: permisoIds.map((id) => ({ id })),
        },
      },
    });
  }
}
