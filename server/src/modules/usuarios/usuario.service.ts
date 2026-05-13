import { db } from "@/config/db";
import bcrypt from "bcryptjs";
import { env } from "@/config/env";
import { MailService } from "@/modules/mail/mail.service";
import {
  CreateUsuarioDto,
  UpdateUsuarioDto,
} from "@/modules/usuarios/usuario.dto";

const prisma = db;

export class UsuarioService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    rolId?: string;
    excludeId: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, rolId, excludeId, sortField, sortOrder } =
      params;
    const skip = (page - 1) * limit;

    const where: any = {
      id: { not: excludeId },
      eliminadoEn: null,
    };

    if (search) {
      where.correo = { contains: search, mode: "insensitive" };
    }

    if (rolId) {
      where.rolId = rolId;
    }

    const [total, usuarios] = await Promise.all([
      (prisma as any).usuarios.count({ where }),
      (prisma as any).usuarios.findMany({
        where,
        skip,
        take: limit,
        include: { roles: true },
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
      }),
    ]);

    return {
      total,
      usuarios: (usuarios as Array<{ contrasena: string } & Record<string, unknown>>).map(
        ({ contrasena: _pwd, roles, ...u }) => ({
          ...u,
          rol: roles,
        })
      ),
      pages: Math.ceil(total / limit),
    };
  }

  static async create(data: CreateUsuarioDto, adminId: string) {
    const existing = await (prisma as any).usuarios.findUnique({
      where: { correo: data.correo },
    });
    if (existing) throw new Error("El correo ya estÃ¡ registrado");

    const rawPassword = this.generateSecurePassword();
    const hashedPassword = await bcrypt.hash(
      rawPassword,
      env.BCRYPT_SALT_ROUNDS,
    );

    const usuario = await (prisma as any).usuarios.create({
      data: {
        ...data,
        nombreUsuario: data.nombreUsuario?.toUpperCase() || "USUARIO",
        contrasena: hashedPassword,
        creadoPor: adminId,
      },
      include: { roles: true },
    });

    const { roles, ...usuarioSinRol } = usuario;
    const usuarioFormateado = { ...usuarioSinRol, rol: roles };

    try {
      await MailService.sendUserPassword(usuario.correo, rawPassword);
    } catch (error) {
      console.error("Error enviando correo:", error);
    }

    return { usuario: usuarioFormateado, password: rawPassword };
  }

  static async update(id: string, data: UpdateUsuarioDto, adminRole: string) {
    const usuario = await (prisma as any).usuarios.findUnique({
      include: { roles: true },
      where: { id },
    });
    if (!usuario) throw new Error("Usuario no encontrado");

    if (adminRole === "GERENTE" && usuario.roles?.nombre === "ADMINISTRADOR") {
      throw new Error("No tienes permisos para modificar a un administrador");
    }

    try {
      const updateData: any = { ...data };
      if (data.nombreUsuario) updateData.nombreUsuario = data.nombreUsuario.toUpperCase();

      const usuario = await (prisma as any).usuarios.update({
        where: { id },
        data: updateData,
        include: { roles: true },
      });

      const { roles, ...usuarioSinRol } = usuario;
      return { ...usuarioSinRol, rol: roles };
    } catch (error) {
      console.error("Prisma Update Error:", error);
      throw error;
    }
  }

  static async bulkDisable(ids: string[], adminRole: string) {
    if (adminRole === "GERENTE") {
      const admins = await (prisma as any).usuarios.count({
        where: {
          id: { in: ids },
          roles: { nombre: "ADMINISTRADOR" },
        },
      });
      if (admins > 0) throw new Error("No puedes deshabilitar administradores");
    }

    return await (prisma as any).usuarios.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }

  private static generateSecurePassword(): string {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const specials = "!@#$%^&*()_+";
    let password = "";
    for (let i = 0; i < 7; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    password += specials.charAt(Math.floor(Math.random() * specials.length));
    return password;
  }
}
