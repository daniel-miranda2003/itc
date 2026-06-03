import { CreateProgramaDto, UpdateProgramaDto } from "@/modules/programas/programa.dto";
import { ProgramaRepository } from "@/modules/programas/programa.repository";
import { formatDate, formatDateTime } from "@/utils/date";
import { Prisma } from "@prisma/client";

const serializePrograma = (p: any) => ({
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

export class ProgramaService {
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
    const where: Prisma.programasWhereInput = {};

    if (search) {
      where.OR = [
        { codigo: { contains: search, mode: "insensitive" } },
        { nombre: { contains: search, mode: "insensitive" } },
      ];
    }
    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const [total, programas] = await Promise.all([
      ProgramaRepository.count(where),
      ProgramaRepository.findMany({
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
      programas: programas.map(serializePrograma),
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
    const where: Prisma.programasWhereInput = {};
    if (params?.search) {
      where.OR = [
        { codigo: { contains: params.search, mode: "insensitive" } },
        { nombre: { contains: params.search, mode: "insensitive" } },
      ];
    }
    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }
    const programas = await ProgramaRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return programas.map(serializePrograma);
  }

  static async getById(id: string) {
    const programa = await ProgramaRepository.findById(id);
    if (!programa) throw new Error("Programa no encontrado");
    return serializePrograma(programa);
  }

  static async create(data: CreateProgramaDto, userId?: string) {
    const existingCodigo = await ProgramaRepository.findByCodigo(data.codigo);
    if (existingCodigo) throw new Error("Ya existe un programa con ese código");
    const existingNombre = await ProgramaRepository.findByNombre(data.nombre);
    if (existingNombre) throw new Error("Ya existe un programa con ese nombre");
    const created = await ProgramaRepository.create({
      codigo: data.codigo.toUpperCase(),
      nombre: data.nombre.toUpperCase(),
      creadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });
    return serializePrograma(created);
  }

  static async update(id: string, data: UpdateProgramaDto, userId?: string) {
    const programa = await ProgramaRepository.findById(id);
    if (!programa) throw new Error("Programa no encontrado");

    if (data.codigo && data.codigo !== programa.codigo) {
      const existing = await ProgramaRepository.findByCodigo(data.codigo);
      if (existing) throw new Error("Ya existe un programa con ese código");
    }
    if (data.nombre && data.nombre !== programa.nombre) {
      const existing = await ProgramaRepository.findByNombre(data.nombre);
      if (existing) throw new Error("Ya existe un programa con ese nombre");
    }

    const updateData: Prisma.programasUpdateInput = { actualizadoPorUser: { connect: { id: userId } }, actualizadoEn: new Date() };
    if (data.codigo !== undefined) updateData.codigo = data.codigo.toUpperCase();
    if (data.nombre !== undefined) updateData.nombre = data.nombre.toUpperCase();
    if (data.estado !== undefined) updateData.estado = data.estado;

    const updated = await ProgramaRepository.update(id, updateData);
    return serializePrograma(updated);
  }

  static async delete(id: string) {
    await ProgramaRepository.findById(id).then((p) => {
      if (!p) throw new Error("Programa no encontrado");
    });
    await ProgramaRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await ProgramaRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }
}
