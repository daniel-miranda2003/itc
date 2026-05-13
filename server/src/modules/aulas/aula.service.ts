import { db } from "@/config/db";
import { CreateAulaDto, UpdateAulaDto } from "./aula.dto";

export class AulaService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, sortField, sortOrder } = params;
    const skip = (page - 1) * limit;

    const where: NonNullable<Parameters<typeof db.aulas.findMany>[0]>["where"] =
      {
        eliminadoEn: null,
      };

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { codigo: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, aulas] = await Promise.all([
      db.aulas.count({ where }),
      db.aulas.findMany({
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
      aulas,
      pages: Math.ceil(total / limit),
    };
  }

  static async create(data: CreateAulaDto) {
    try {
      const existing = await db.aulas.findUnique({
        where: { codigo: data.codigo },
      });
      if (existing) throw new Error("Ya existe un aula con ese cÃ³digo");

      return await db.aulas.create({
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2002")
        throw new Error("Ya existe un aula con ese cÃ³digo");
      throw new Error("Error al crear el aula");
    }
  }

  static async update(id: string, data: UpdateAulaDto) {
    try {
      const aula = await db.aulas.findUnique({ where: { id } });
      if (!aula) throw new Error("Aula no encontrada");

      if (data.codigo && data.codigo !== aula.codigo) {
        const existing = await db.aulas.findUnique({
          where: { codigo: data.codigo },
        });
        if (existing) throw new Error("Ya existe otra aula con ese cÃ³digo");
      }

      return await db.aulas.update({
        where: { id },
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2025") throw new Error("Aula no encontrada");
      if (error?.code === "P2002")
        throw new Error("Ya existe otra aula con ese cÃ³digo");
      throw new Error("Error al actualizar el aula");
    }
  }

  static async bulkDisable(ids: string[]) {
    return db.aulas.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
