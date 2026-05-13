import { db } from "@/config/db";
import {
  CreateProgramaDto,
  UpdateProgramaDto,
} from "@/modules/programas/programa.dto";

export class ProgramaService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, sortField, sortOrder } = params;
    const skip = (page - 1) * limit;

    const where: NonNullable<
      Parameters<typeof db.programas.findMany>[0]
    >["where"] = {
      eliminadoEn: null,
    };

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { codigo: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, programas] = await Promise.all([
      db.programas.count({ where }),
      db.programas.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
      }),
    ]);

    return {
      total,
      programas,
      pages: Math.ceil(total / limit),
    };
  }

  static async create(data: CreateProgramaDto) {
    try {
      const existingNombre = await db.programas.findUnique({
        where: { nombre: data.nombre },
      });
      if (existingNombre)
        throw new Error("Ya existe un programa con ese nombre");

      const existingCodigo = await db.programas.findUnique({
        where: { codigo: data.codigo },
      });
      if (existingCodigo)
        throw new Error("Ya existe un programa con ese cÃ³digo");

      return await db.programas.create({
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2002") {
        if (error?.meta?.target?.includes("nombre"))
          throw new Error("Ya existe un programa con ese nombre");
        if (error?.meta?.target?.includes("codigo"))
          throw new Error("Ya existe un programa con ese cÃ³digo");
        throw new Error("Ya existe un programa con esos datos");
      }
      throw new Error("Error al crear el programa");
    }
  }

  static async update(id: string, data: UpdateProgramaDto) {
    try {
      const programa = await db.programas.findUnique({ where: { id } });
      if (!programa) throw new Error("Programa no encontrado");

      if (data.nombre && data.nombre !== programa.nombre) {
        const existing = await db.programas.findUnique({
          where: { nombre: data.nombre },
        });
        if (existing) throw new Error("Ya existe otro programa con ese nombre");
      }

      if (data.codigo && data.codigo !== programa.codigo) {
        const existing = await db.programas.findUnique({
          where: { codigo: data.codigo },
        });
        if (existing)
          throw new Error("Ya existe otro programa con ese cÃ³digo");
      }

      return await db.programas.update({
        where: { id },
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2025") throw new Error("Programa no encontrado");
      if (error?.code === "P2002") {
        if (error?.meta?.target?.includes("nombre"))
          throw new Error("Ya existe otro programa con ese nombre");
        if (error?.meta?.target?.includes("codigo"))
          throw new Error("Ya existe otro programa con ese cÃ³digo");
        throw new Error("Ya existe otro programa con esos datos");
      }
      throw new Error("Error al actualizar el programa");
    }
  }

  static async bulkDisable(ids: string[]) {
    return db.programas.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
