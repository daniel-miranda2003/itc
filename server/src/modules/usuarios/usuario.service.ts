import bcrypt from "bcryptjs";
import {
  CreateUsuarioDto,
  UpdateUsuarioDto,
} from "@/modules/usuarios/usuario.dto";
import { UsuarioRepository } from "@/modules/usuarios/usuario.repository";
import { formatDateTime } from "@/utils/date";
import { Prisma } from "@prisma/client";
import { env } from "@/config/env";
import { MailService } from "@/modules/mail/mail.service";

function generarContrasenaSimple(): string {
  const letras = "abcdefghijklmnopqrstuvwxyz";
  const mayusculas = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let pass = "";
  for (let i = 0; i < 3; i++) {
    pass += letras[Math.floor(Math.random() * letras.length)];
    pass += mayusculas[Math.floor(Math.random() * mayusculas.length)];
  }
  return pass;
}

export const serializeUsuario = (u: any) => {
  const {
    contrasena,
    dosFactorSecreto,
    tokenRecuperacion,
    tokenRecuperacionExpira,
    ...safe
  } = u;

  return {
    ...safe,
    rol: u.roles ?? u.rol,
    roles: undefined,
    creadoEn: formatDateTime(u.creadoEn),
    actualizadoEn: formatDateTime(u.actualizadoEn),
    creadoPorUser: u.creadoPorUser
      ? {
          id: u.creadoPorUser.id,
          nombreUsuario: u.creadoPorUser.nombreUsuario,
        }
      : undefined,
    actualizadoPorUser: u.actualizadoPorUser
      ? {
          id: u.actualizadoPorUser.id,
          nombreUsuario: u.actualizadoPorUser.nombreUsuario,
        }
      : undefined,
  };
};

function buildOrderBy(
  sortField: string,
  sortOrder: number,
): Record<string, any> {
  const order: "asc" | "desc" = sortOrder === 1 ? "asc" : "desc";
  const fields = sortField.replace("rol.", "roles.").split(".");
  return fields.reduceRight<any>((acc, field) => ({ [field]: acc }), order);
}

export class UsuarioService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
    rolId?: string;
    excludeId?: string;
    estado?: string | boolean;
  }) {
    const {
      page,
      limit,
      search,
      sortField,
      sortOrder,
      rolId,
      excludeId,
      estado,
    } = params;
    const skip = (page - 1) * limit;
    const where: Prisma.usuariosWhereInput = {};

    if (search) {
      where.OR = [
        { nombreUsuario: { contains: search, mode: "insensitive" } },
        { correo: { contains: search, mode: "insensitive" } },
      ];
    }
    if (rolId) where.rolId = rolId;
    if (excludeId) where.id = { not: excludeId };
    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const [total, usuarios] = await Promise.all([
      UsuarioRepository.count(where),
      UsuarioRepository.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? buildOrderBy(sortField, sortOrder ?? 1)
          : { creadoEn: "desc" },
        include: {
          roles: { select: { id: true, nombre: true } },
          creadoPorUser: { select: { id: true, nombreUsuario: true } },
          actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        },
      }),
    ]);

    return {
      usuarios: (usuarios as any[]).map(serializeUsuario),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getAll(params?: {
    search?: string;
    sortField?: string;
    sortOrder?: number;
    rolId?: string;
    excludeId?: string;
    estado?: string | boolean;
  }) {
    const where: Prisma.usuariosWhereInput = {};
    if (params?.search) {
      where.OR = [
        { nombreUsuario: { contains: params.search, mode: "insensitive" } },
        { correo: { contains: params.search, mode: "insensitive" } },
      ];
    }
    if (params?.rolId) where.rolId = params.rolId;
    if (params?.excludeId) where.id = { not: params.excludeId };
    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }

    const usuarios = await UsuarioRepository.findMany({
      where,
      orderBy: params?.sortField
        ? buildOrderBy(params.sortField, params.sortOrder ?? 1)
        : { nombreUsuario: "asc" },
      include: {
        roles: { select: { id: true, nombre: true } },
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });

    return (usuarios as any[]).map(serializeUsuario);
  }

  static async getById(id: string) {
    const usuario = await UsuarioRepository.findById(id);
    if (!usuario) throw new Error("Usuario no encontrado");
    return serializeUsuario(usuario);
  }

  static async create(data: CreateUsuarioDto, userId?: string) {
    const existing = await UsuarioRepository.findByUsername(data.nombreUsuario);
    if (existing) throw new Error("El nombre de usuario ya existe");
    const existingCorreo = await UsuarioRepository.findByEmail(data.correo);
    if (existingCorreo) throw new Error("El correo electrónico ya existe");

    const tempPassword = generarContrasenaSimple();
    const hashedPassword = await bcrypt.hash(
      tempPassword,
      env.BCRYPT_SALT_ROUNDS,
    );

    const usuario = await UsuarioRepository.create({
      nombreUsuario: data.nombreUsuario,
      correo: data.correo,
      contrasena: hashedPassword,
      contrasenaCambiadaEn: null,
      roles: { connect: { id: data.rolId } },
      creadoPorUser: userId ? { connect: { id: userId } } : undefined,
      actualizadoEn: new Date(),
    });

    await MailService.sendUserPassword(data.correo, tempPassword);

    return serializeUsuario(usuario);
  }

  static async update(id: string, data: UpdateUsuarioDto, userId?: string) {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (data.rolId !== undefined && !uuidRegex.test(data.rolId)) {
      throw new Error(`rolId inválido: se esperaba un UUID`);
    }
    if (userId !== undefined && !uuidRegex.test(userId)) {
      userId = undefined;
    }

    const usuario = await UsuarioRepository.findById(id);
    if (!usuario) throw new Error("Usuario no encontrado");

    if (data.nombreUsuario && data.nombreUsuario !== usuario.nombreUsuario) {
      const existing = await UsuarioRepository.findByUsername(
        data.nombreUsuario,
      );
      if (existing) throw new Error("El nombre de usuario ya existe");
    }
    if (data.correo && data.correo !== usuario.correo) {
      const existing = await UsuarioRepository.findByEmail(data.correo);
      if (existing) throw new Error("El correo electrónico ya existe");
    }

    const updateData: any = {
      actualizadoPorUser: userId ? { connect: { id: userId } } : undefined,
      actualizadoEn: new Date(),
    };
    if (data.nombreUsuario !== undefined)
      updateData.nombreUsuario = data.nombreUsuario;
    if (data.correo !== undefined) updateData.correo = data.correo;
    if (data.rolId !== undefined)
      updateData.roles = { connect: { id: data.rolId } };
    if (data.estado !== undefined) updateData.estado = data.estado;

    const updated = await UsuarioRepository.update(id, updateData);
    const withRoles = await UsuarioRepository.findMany({
      where: { id: updated.id },
      include: {
        roles: { select: { id: true, nombre: true } },
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });

    return serializeUsuario(withRoles[0]);
  }

  static async delete(id: string) {
    await UsuarioRepository.findById(id).then((u) => {
      if (!u) throw new Error("Usuario no encontrado");
    });
    await UsuarioRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await UsuarioRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }
}
