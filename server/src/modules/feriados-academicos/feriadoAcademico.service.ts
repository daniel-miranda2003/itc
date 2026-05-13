import { db } from "@/config/db";
import {
  CreateFeriadoAcademicoDto,
  UpdateFeriadoAcademicoDto,
} from "@/modules/feriados-academicos/feriadoAcademico.dto";

export class FeriadoAcademicoService {
  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, sortField, sortOrder } = params;

    try {
      const where: NonNullable<
        Parameters<typeof db.feriados_academicos.findMany>[0]
      >["where"] = {};

      if (search) {
        where.nombre = { contains: search, mode: "insensitive" };
      }

      const [total, feriados] = await Promise.all([
        db.feriados_academicos.count({ where }),
        db.feriados_academicos.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy:
            sortField &&
            ["nombre", "mes", "dia", "estado", "creadoEn"].includes(sortField)
              ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
              : { mes: "asc" },
        }),
      ]);

      return {
        total,
        feriados,
        pages: Math.ceil(total / limit),
      };
    } catch (error) {
      console.error("Error in FeriadoAcademicoService.list:", error);
      throw error;
    }
  }

  static async create(data: CreateFeriadoAcademicoDto) {
    try {
      const existing = await db.feriados_academicos.findUnique({
        where: {
          mes_dia: {
            mes: data.mes,
            dia: data.dia,
          },
        },
      });
      if (existing) throw new Error("Ya existe un feriado en esa fecha");

      return await db.feriados_academicos.create({
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2002")
        throw new Error("Ya existe un feriado en esa fecha");
      throw new Error("Error al crear el feriado");
    }
  }

  static async update(id: string, data: UpdateFeriadoAcademicoDto) {
    try {
      const feriado = await db.feriados_academicos.findUnique({
        where: { id },
      });
      if (!feriado) throw new Error("Feriado acadÃ©mico no encontrado");

      if (data.mes !== undefined || data.dia !== undefined) {
        const mes = data.mes ?? feriado.mes;
        const dia = data.dia ?? feriado.dia;

        const existing = await db.feriados_academicos.findUnique({
          where: {
            mes_dia: {
              mes,
              dia,
            },
          },
        });
        if (existing && existing.id !== id)
          throw new Error("Ya existe otro feriado en esa fecha");
      }

      return await db.feriados_academicos.update({
        where: { id },
        data: { ...data, actualizadoEn: new Date() },
      });
    } catch (error: any) {
      if (error?.code === "P2025")
        throw new Error("Feriado acadÃ©mico no encontrado");
      if (error?.code === "P2002")
        throw new Error("Ya existe otro feriado en esa fecha");
      throw new Error("Error al actualizar el feriado");
    }
  }

  static async bulkDisable(ids: string[]) {
    return db.feriados_academicos.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
