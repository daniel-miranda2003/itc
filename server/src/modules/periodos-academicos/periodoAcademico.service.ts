import {
  CreatePeriodoAcademicoDto,
  UpdatePeriodoAcademicoDto,
} from "@/modules/periodos-academicos/periodoAcademico.dto";
import { PeriodoAcademicoRepository } from "@/modules/periodos-academicos/periodoAcademico.repository";
import { formatDate, formatDateTime } from "@/utils/date";
import { Prisma } from "@prisma/client";

const serializePeriodo = (p: any) => ({
  ...p,
  fechaInicio: formatDate(p.fechaInicio),
  fechaInicioRaw: p.fechaInicio ? new Date(p.fechaInicio).toISOString() : null,
  fechaFin: formatDate(p.fechaFin),
  fechaFinRaw: p.fechaFin ? new Date(p.fechaFin).toISOString() : null,
  creadoEn: formatDateTime(p.creadoEn),
  actualizadoEn: formatDateTime(p.actualizadoEn),
  creadoPorUser: p.creadoPorUser
    ? { id: p.creadoPorUser.id, nombreUsuario: p.creadoPorUser.nombreUsuario }
    : null,
  actualizadoPorUser: p.actualizadoPorUser
    ? { id: p.actualizadoPorUser.id, nombreUsuario: p.actualizadoPorUser.nombreUsuario }
    : null,
});

export class PeriodoAcademicoService {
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
    const where: Prisma.periodos_academicosWhereInput = {};

    if (search) {
      where.OR = [{ nombre: { contains: search, mode: "insensitive" } }];
    }
    if (estado !== undefined && estado !== "") {
      where.estado = String(estado) === "true";
    }

    const [total, periodos] = await Promise.all([
      PeriodoAcademicoRepository.count(where),
      PeriodoAcademicoRepository.findMany({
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
      periodos: periodos.map(serializePeriodo),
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
    const where: Prisma.periodos_academicosWhereInput = {};
    if (params?.search) {
      where.OR = [{ nombre: { contains: params.search, mode: "insensitive" } }];
    }
    if (params?.estado !== undefined && params.estado !== "") {
      where.estado = String(params.estado) === "true";
    }
    const periodos = await PeriodoAcademicoRepository.findMany({
      where,
      orderBy: params?.sortField
        ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
        : { nombre: "asc" },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
        actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return periodos.map(serializePeriodo);
  }

  static async getById(id: string) {
    const periodo = await PeriodoAcademicoRepository.findById(id);
    if (!periodo) throw new Error("Periodo no encontrado");
    return serializePeriodo(periodo);
  }

  static async create(data: CreatePeriodoAcademicoDto, userId?: string) {
    const existing = await PeriodoAcademicoRepository.findByNombre(data.nombre);
    if (existing) throw new Error("Ya existe un periodo con este nombre");
    const created = await PeriodoAcademicoRepository.create({
      nombre: data.nombre.toUpperCase(),
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      creadoPorUser: { connect: { id: userId } },
      actualizadoEn: new Date(),
    });
    return serializePeriodo(created);
  }

  static async update(id: string, data: UpdatePeriodoAcademicoDto, userId?: string) {
    const periodo = await PeriodoAcademicoRepository.findById(id);
    if (!periodo) throw new Error("Periodo no encontrado");

    if (data.nombre && data.nombre !== periodo.nombre) {
      const existing = await PeriodoAcademicoRepository.findByNombre(data.nombre);
      if (existing) throw new Error("Ya existe un periodo con este nombre");
    }

    const updateData: Prisma.periodos_academicosUpdateInput = { actualizadoPorUser: { connect: { id: userId } }, actualizadoEn: new Date() };
    if (data.nombre !== undefined) updateData.nombre = data.nombre.toUpperCase();
    if (data.fechaInicio !== undefined) updateData.fechaInicio = data.fechaInicio;
    if (data.fechaFin !== undefined) updateData.fechaFin = data.fechaFin;
    if (data.estado !== undefined) updateData.estado = data.estado;

    const updated = await PeriodoAcademicoRepository.update(id, updateData);
    return serializePeriodo(updated);
  }

  static async delete(id: string) {
    await PeriodoAcademicoRepository.findById(id).then((p) => {
      if (!p) throw new Error("Periodo no encontrado");
    });
    await PeriodoAcademicoRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDisable(ids: string[]) {
    const result = await PeriodoAcademicoRepository.updateMany(ids, { estado: false });
    return { modified: result.count };
  }

  static async getActual() {
    const periodo = await PeriodoAcademicoRepository.findActual();
    if (!periodo) return null;
    return serializePeriodo(periodo);
  }

  static async setActual(id: string) {
    await PeriodoAcademicoRepository.findById(id).then((p) => {
      if (!p) throw new Error("Periodo no encontrado");
    });
    await PeriodoAcademicoRepository.setAllNotActual();
    const updated = await PeriodoAcademicoRepository.update(id, { esActual: true });
    return serializePeriodo(updated);
  }
}
