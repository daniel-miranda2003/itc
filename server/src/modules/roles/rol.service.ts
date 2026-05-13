import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { CreateRolDto, UpdateRolDto } from "@/modules/roles/rol.dto";

export class RolService {
  static async getAll() {
    return db.roles.findMany({
      where: { nombre: { not: "CLIENTE" } },
      include: {
        permisos: true,
        _count: {
          select: { usuarios: true },
        },
      },
      orderBy: { nombre: "asc" },
    });
  }

  static async create(data: CreateRolDto) {
    const rolExistente = await db.roles.findUnique({
      where: { nombre: data.nombre },
    });
    if (rolExistente) {
      throw new Error("El rol ya existe");
    }

    const connectPermisos =
      data.permisos && Array.isArray(data.permisos)
        ? data.permisos.map((id: string) => ({ id }))
        : [];

    return db.roles.create({
      data: {
        nombre: data.nombre.toUpperCase(),
        estado: data.estado !== undefined ? data.estado : true,
        actualizadoEn: new Date(),
        permisos: {
          connect: connectPermisos,
        },
      },
      include: { permisos: true },
    });
  }

  static async update(id: string, data: UpdateRolDto) {
    const rol = await db.roles.findUnique({ where: { id } });
    if (!rol) {
      throw new Error("Rol no encontrado");
    }

    if (
      rol.nombre === "ADMINISTRADOR" &&
      data.nombre &&
      data.nombre !== "ADMINISTRADOR"
    ) {
      throw new Error(
        "No se puede renombrar el rol de Administrador principal",
      );
    }

    if (data.nombre && data.nombre !== rol.nombre) {
      const rolExistente = await db.roles.findUnique({
        where: { nombre: data.nombre },
      });
      if (rolExistente) {
        throw new Error("Ya existe otro rol con ese nombre");
      }
    }

    const updateData: Prisma.rolesUpdateInput = {
      nombre:
        data.nombre !== undefined ? data.nombre.toUpperCase() : rol.nombre,
      estado: data.estado !== undefined ? data.estado : rol.estado,
      actualizadoEn: new Date(),
    };

    if (data.permisos && Array.isArray(data.permisos)) {
      updateData.permisos = {
        set: data.permisos.map((pId: string) => ({ id: pId })),
      };
    }

    return db.roles.update({
      where: { id },
      data: updateData,
      include: { permisos: true },
    });
  }

  static async delete(id: string) {
    const rol = await db.roles.findUnique({
      where: { id },
      include: { _count: { select: { usuarios: true } } },
    });

    if (!rol) {
      throw new Error("Rol no encontrado");
    }

    if (rol.nombre === "ADMINISTRADOR") {
      throw new Error("No se puede eliminar el rol de Administrador");
    }

    if (rol._count.usuarios > 0) {
      throw new Error(
        "No se puede eliminar el rol porque tiene usuarios asignados",
      );
    }

    return db.roles.delete({ where: { id } });
  }

  static async bulkDisable(ids: string[]) {
    const adminRoles = await db.roles.count({
      where: {
        id: { in: ids },
        nombre: "ADMINISTRADOR",
      },
    });
    if (adminRoles > 0)
      throw new Error("No se puede deshabilitar el rol de Administrador");

    return db.roles.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
