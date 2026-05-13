import { db } from "@/config/db";
import {
  CreatePeriodoAcademicoDto,
  UpdatePeriodoAcademicoDto,
} from "@/modules/periodos-academicos/periodoAcademico.dto";

export class PeriodoAcademicoService {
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
      Parameters<typeof db.periodos_academicos.findMany>[0]
    >["where"] = {};

    if (search) {
      where.nombre = { contains: search, mode: "insensitive" };
    }

    const [total, periodos] = await Promise.all([
      db.periodos_academicos.count({ where }),
      db.periodos_academicos.findMany({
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
      periodos,
      pages: Math.ceil(total / limit),
    };
  }

  static async create(data: CreatePeriodoAcademicoDto) {
    try {
      const existing = await db.periodos_academicos.findUnique({
        where: { nombre: data.nombre },
      });
      if (existing) throw new Error("El periodo acadÃ©mico ya existe");

      return await db.periodos_academicos.create({
        data: {
          ...data,
          nombre: data.nombre.toUpperCase(),
          actualizadoEn: new Date(),
        },
      });
    } catch (error: any) {
      if (error?.code === "P2002")
        throw new Error("El periodo acadÃ©mico ya existe");
      throw new Error("Error al crear el periodo acadÃ©mico");
    }
  }

  static async update(id: string, data: UpdatePeriodoAcademicoDto) {
    try {
      const periodo = await db.periodos_academicos.findUnique({
        where: { id },
      });
      if (!periodo) throw new Error("Periodo acadÃ©mico no encontrado");

      if (data.nombre && data.nombre !== periodo.nombre) {
        const existing = await db.periodos_academicos.findUnique({
          where: { nombre: data.nombre },
        });
        if (existing)
          throw new Error("Ya existe otro periodo acadÃ©mico con ese nombre");
      }

      const updateData = { ...data, actualizadoEn: new Date() };
      if (data.nombre) updateData.nombre = data.nombre.toUpperCase();

      return await db.periodos_academicos.update({
        where: { id },
        data: updateData,
      });
    } catch (error: any) {
      if (error?.code === "P2025")
        throw new Error("Periodo acadÃ©mico no encontrado");
      if (error?.code === "P2002")
        throw new Error("Ya existe otro periodo acadÃ©mico con ese nombre");
      throw new Error("Error al actualizar el periodo acadÃ©mico");
    }
  }

  static async bulkDisable(ids: string[]) {
    return db.periodos_academicos.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }

  static async setActual(id: string) {
    try {
      return await db.$transaction([
        db.periodos_academicos.updateMany({
          data: { esActual: false, actualizadoEn: new Date() },
        }),
        db.periodos_academicos.update({
          where: { id },
          data: { esActual: true, actualizadoEn: new Date() },
        }),
      ]);
    } catch (error: any) {
      if (error?.code === "P2025")
        throw new Error("Periodo acadÃ©mico no encontrado");
      throw new Error("Error al establecer el periodo actual");
    }
  }
}
