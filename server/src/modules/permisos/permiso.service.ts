import { CreatePermisoDto, UpdatePermisoDto } from "@/modules/permisos/permiso.dto";
import { PermisoRepository } from "./permiso.repository";
import { Prisma } from "@prisma/client";
import { formatDate, formatDateTime } from "@/utils/date";

const serializePermiso = (p: any) => ({
  ...p,
  creadoEn: formatDateTime(p.creadoEn),
  actualizadoEn: formatDateTime(p.actualizadoEn),
  creadoPorUser: p.creadoPorUser
    ? { id: p.creadoPorUser.id, nombreUsuario: p.creadoPorUser.nombreUsuario }
    : null,
  actualizadoPorUser: p.actualizadoPorUser
    ? { id: p.actualizadoPorUser.id, nombreUsuario: p.actualizadoPorUser.nombreUsuario }
    : null,
});

export class PermisoService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
    estado?: string | boolean;
  }) {
    const { page, limit, search, sortField, sortOrder, estado } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.permisosWhereInput = {};

    if (search) {
      where.nombre = { contains: search, mode: "insensitive" };
    }

    if (estado !== undefined && estado !== "") {
      const estadoBool = String(estado) === "true";
      where.estado = estadoBool;
    }

    const [total, permisos] = await Promise.all([
      PermisoRepository.count(where),
      PermisoRepository.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
        include: {
          creadoPorUser: { select: { id: true, nombreUsuario: true } },
          actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
        },
      }),
    ]);

    return {
      permisos: permisos.map(serializePermiso),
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
    estado?: string | boolean;
  }) {
    const where: Prisma.permisosWhereInput = {};

    if (params?.search) {
      where.nombre = { contains: params.search, mode: "insensitive" };
    }

    if (params?.estado !== undefined && params.estado !== "") {
      const estadoBool = String(params.estado) === "true";
      where.estado = estadoBool;
    }

    const permisos = await PermisoRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });

    return permisos.map(serializePermiso);
  }

  static async getById(id: string) {
    const permiso = await PermisoRepository.findById(id);
    if (!permiso) throw new Error("Permiso no encontrado");
    return serializePermiso(permiso);
  }

  static async create(data: CreatePermisoDto, userId?: string) {
    const existing = await PermisoRepository.findByNombre(data.nombre);
    if (existing) throw new Error("El permiso ya existe");

    const permiso = await PermisoRepository.create({
      nombre: data.nombre.toUpperCase(),
      descripcion: data.descripcion,
      creadoPorUser: { connect: { id: userId } },
      actualizadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });
    return serializePermiso(permiso);
  }

  static async update(id: string, data: UpdatePermisoDto, userId?: string) {
    await this.getById(id);

    if (data.nombre) {
      const existing = await PermisoRepository.findByNombre(data.nombre);
      if (existing && existing.id !== id) throw new Error("El permiso ya existe");
    }

    const permiso = await PermisoRepository.update(id, {
      nombre: data.nombre?.toUpperCase(),
      descripcion: data.descripcion,
      actualizadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });
    return serializePermiso(permiso);
  }

  static async delete(id: string) {
    await this.getById(id);
    await PermisoRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await PermisoRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }
}
