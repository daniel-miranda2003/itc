import {
  CreateModalidadDto,
  UpdateModalidadDto,
} from "@/modules/modalidades/modalidad.dto";
import { ModalidadRepository } from "@/modules/modalidades/modalidad.repository";
import { formatDate, formatDateTime } from "@/utils/date";
import { Prisma } from "@prisma/client";

const serializeModalidad = (m: any) => ({
  ...m,
  creadoEn: formatDateTime(m.creadoEn),
  actualizadoEn: formatDateTime(m.actualizadoEn),
  creadoPorUser: m.creadoPorUser
    ? { id: m.creadoPorUser.id, nombreUsuario: m.creadoPorUser.nombreUsuario }
    : null,
  actualizadoPorUser: m.actualizadoPorUser
    ? {
        id: m.actualizadoPorUser.id,
        nombreUsuario: m.actualizadoPorUser.nombreUsuario,
      }
    : null,
});

export class ModalidadService {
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
    const where: Prisma.modalidadesWhereInput = {};

    if (search) {
      where.OR = [{ nombre: { contains: search, mode: "insensitive" } }];
    }
    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const [total, modalidades] = await Promise.all([
      ModalidadRepository.count(where),
      ModalidadRepository.findMany({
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
      modalidades: modalidades.map(serializeModalidad),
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
    const where: Prisma.modalidadesWhereInput = {};
    if (params?.search) {
      where.OR = [{ nombre: { contains: params.search, mode: "insensitive" } }];
    }
    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }
    const modalidades = await ModalidadRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return modalidades.map(serializeModalidad);
  }

  static async getById(id: string) {
    const modalidad = await ModalidadRepository.findById(id);
    if (!modalidad) throw new Error("Modalidad no encontrada");
    return serializeModalidad(modalidad);
  }

  static async create(data: CreateModalidadDto, userId?: string) {
    const existing = await ModalidadRepository.findByNombre(data.nombre);
    if (existing) throw new Error("Ya existe una modalidad con ese nombre");
    const created = await ModalidadRepository.create({
      nombre: data.nombre.toUpperCase(),
      duracionMeses: data.duracionMeses,
      creadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });
    return serializeModalidad(created);
  }

  static async update(id: string, data: UpdateModalidadDto, userId?: string) {
    const modalidad = await ModalidadRepository.findById(id);
    if (!modalidad) throw new Error("Modalidad no encontrada");

    if (data.nombre && data.nombre !== modalidad.nombre) {
      const existing = await ModalidadRepository.findByNombre(data.nombre);
      if (existing) throw new Error("Ya existe una modalidad con ese nombre");
    }

    const updateData: Prisma.modalidadesUpdateInput = {
      actualizadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    };
    if (data.nombre !== undefined)
      updateData.nombre = data.nombre.toUpperCase();
    if (data.duracionMeses !== undefined)
      updateData.duracionMeses = data.duracionMeses;
    if (data.estado !== undefined) updateData.estado = data.estado;

    const updated = await ModalidadRepository.update(id, updateData);
    return serializeModalidad(updated);
  }

  static async delete(id: string) {
    await ModalidadRepository.findById(id).then((m) => {
      if (!m) throw new Error("Modalidad no encontrada");
    });
    await ModalidadRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await ModalidadRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }
}
