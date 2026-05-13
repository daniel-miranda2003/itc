import { db } from "@/config/db";
import {
  CreatePermisoDto,
  UpdatePermisoDto,
} from "@/modules/permisos/permiso.dto";

export class PermisoService {
  static async getAll() {
    return db.permisos.findMany({
      orderBy: [{ modulo: "asc" }, { nombre: "asc" }],
    });
  }

  static async create(data: CreatePermisoDto) {
    const permisoExistente = await db.permisos.findUnique({
       where: { nombre: data.nombre },
     });
     if (permisoExistente) {
       throw new Error("El permiso ya existe");
     }
     return db.permisos.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        modulo: data.modulo,
        estado: true,
      },
    });
  }

  static async update(id: string, data: UpdatePermisoDto) {
    const permiso = await db.permisos.findUnique({ where: { id } });
     if (!permiso) {
       throw new Error("Permiso no encontrado");
     }

     if (data.nombre && data.nombre !== permiso.nombre) {
       const permisoExistente = await db.permisos.findUnique({
         where: { nombre: data.nombre },
       });
       if (permisoExistente) {
         throw new Error("Ya existe otro permiso con ese nombre");
       }
     }

     return db.permisos.update({
      where: { id },
      data: {
        nombre: data.nombre !== undefined ? data.nombre : permiso.nombre,
        descripcion:
          data.descripcion !== undefined
            ? data.descripcion
            : permiso.descripcion,
        modulo: data.modulo !== undefined ? data.modulo : permiso.modulo,
        estado: data.estado !== undefined ? data.estado : permiso.estado,
      },
    });
  }

  static async delete(id: string) {
    const permiso = await db.permisos.findUnique({ where: { id } });
     if (!permiso) {
       throw new Error("Permiso no encontrado");
     }

     return db.permisos.delete({ where: { id } });
  }

  static async bulkDisable(ids: string[]) {
    return db.permisos.updateMany({
      where: { id: { in: ids } },
      data: { estado: false },
    });
  }
}
