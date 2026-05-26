import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { PerfilEntity } from "@/modules/perfil/perfil.entity";

export class PerfilRepository {
  private static readonly prisma = db;

  static async findById(id: string) {
    const data = await this.prisma.usuarios.findUnique({
      where: { id },
      include: { 
        roles: { 
          include: { 
            permisos: true 
          } 
        } 
      },
    });
    return data ? new PerfilEntity(data) : null;
  }

  static async findByEmail(correo: string) {
    const data = await this.prisma.usuarios.findUnique({ where: { correo } });
    return data ? new PerfilEntity(data) : null;
  }

  static async findByUsername(nombreUsuario: string) {
    const data = await this.prisma.usuarios.findFirst({
      where: { nombreUsuario },
    });
    return data ? new PerfilEntity(data) : null;
  }

  static async update(id: string, data: Prisma.usuariosUpdateInput) {
    const result = await this.prisma.usuarios.update({
      where: { id },
      data,
    });
    return new PerfilEntity(result);
  }
}
