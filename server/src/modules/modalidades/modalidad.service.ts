import { db } from "@/config/db";
import {
  CreateModalidadDto,
  UpdateModalidadDto,
} from "@/modules/modalidades/modalidad.dto";

export class ModalidadService {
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
      Parameters<typeof db.modalidades.findMany>[0]
    >["where"] = {};

    if (search) {
      where.nombre = { contains: search, mode: "insensitive" };
    }

    const [total, modalidades] = await Promise.all([
      db.modalidades.count({ where }),
      db.modalidades.findMany({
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
      modalidades,
      pages: Math.ceil(total / limit),
    };
  }

  static async create(data: CreateModalidadDto) {
    try {
      const existing = await db.modalidades.findUnique({
        where: { nombre: data.nombre },
      });
      if (existing) throw new Error("La modalidad ya existe");

      return await db.modalidades.create({
        data: {
          ...data,
          nombre: data.nombre.toUpperCase(),
          actualizadoEn: new Date(),
        },
      });
    } catch (error: any) {
      if (error?.code === "P2002") throw new Error("La modalidad ya existe");
      throw new Error("Error al crear la modalidad");
    }
  }

  static async update(id: string, data: UpdateModalidadDto) {
    try {
      const modalidad = await db.modalidades.findUnique({ where: { id } });
      if (!modalidad) throw new Error("Modalidad no encontrada");

      if (data.nombre && data.nombre !== modalidad.nombre) {
        const existing = await db.modalidades.findUnique({
          where: { nombre: data.nombre },
        });
        if (existing)
          throw new Error("Ya existe otra modalidad con ese nombre");
      }

      const updateData = { ...data, actualizadoEn: new Date() };
      if (data.nombre) updateData.nombre = data.nombre.toUpperCase();

      return await db.modalidades.update({ where: { id }, data: updateData });
    } catch (error: any) {
      if (error?.code === "P2025") throw new Error("Modalidad no encontrada");
      if (error?.code === "P2002")
        throw new Error("Ya existe otra modalidad con ese nombre");
      throw new Error("Error al actualizar la modalidad");
    }
  }

  static async bulkDisable(ids: string[]) {
    return db.modalidades.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
