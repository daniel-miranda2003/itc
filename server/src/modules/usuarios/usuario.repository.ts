import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class UsuarioRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.usuariosFindManyArgs) {
    return this.prisma.usuarios.findMany(params);
  }

  static async count(where?: Prisma.usuariosWhereInput) {
    return this.prisma.usuarios.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.usuarios.findFirst({
      where: { id },
    });
  }

  static async findByUsername(nombreUsuario: string) {
    return this.prisma.usuarios.findFirst({
      where: { nombreUsuario },
    });
  }

  static async findByEmail(correo: string) {
    return this.prisma.usuarios.findFirst({
      where: { correo },
    });
  }

  static async create(data: Prisma.usuariosCreateInput) {
    return this.prisma.usuarios.create({ data });
  }

  static async update(id: string, data: Prisma.usuariosUpdateInput) {
    return this.prisma.usuarios.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.usuarios.delete({
      where: { id },
    });
  }

  static async updateMany(
    ids: string[],
    data: Prisma.usuariosUpdateManyArgs["data"],
  ) {
    return this.prisma.usuarios.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
