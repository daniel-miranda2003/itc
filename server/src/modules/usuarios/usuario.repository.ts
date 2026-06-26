import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Usuario } from "@/modules/usuarios/usuario.entity";

export class UsuarioRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.usuariosFindManyArgs) {
    const data = await this.prisma.usuarios.findMany(params);
    return data.map((item: any) => new Usuario(item));
  }

  static async count(where?: Prisma.usuariosWhereInput) {
    return this.prisma.usuarios.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.usuarios.findFirst({
      where: { id },
      include: {
        roles: { select: { id: true, nombre: true } },
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return data ? new Usuario(data) : null;
  }

  static async findByUsername(nombreUsuario: string) {
    const data = await this.prisma.usuarios.findFirst({
      where: { nombreUsuario },
    });
    return data ? new Usuario(data) : null;
  }

  static async findByEmail(correo: string) {
    const data = await this.prisma.usuarios.findFirst({
      where: { correo },
    });
    return data ? new Usuario(data) : null;
  }

  static async create(data: Prisma.usuariosCreateInput) {
    const result = await this.prisma.usuarios.create({ data });
    return new Usuario(result);
  }

  static async update(id: string, data: Prisma.usuariosUpdateInput) {
    const result = await this.prisma.usuarios.update({
      where: { id },
      data,
    });
    return new Usuario(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.usuarios.delete({
      where: { id },
    });
    return new Usuario(result);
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
