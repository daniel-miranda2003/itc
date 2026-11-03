import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class ActividadRepository {
  static async findMany(params: Prisma.actividadesFindManyArgs) {
    return db.actividades.findMany(params);
  }

  static async count(where?: Prisma.actividadesWhereInput) {
    return db.actividades.count({ where });
  }

  static async findById(id: string) {
    return db.actividades.findUnique({ where: { id } });
  }

  static async create(data: Prisma.actividadesCreateInput) {
    return db.actividades.create({ data });
  }

  static async update(id: string, data: Prisma.actividadesUpdateInput) {
    return db.actividades.update({ where: { id }, data });
  }

  static async delete(id: string) {
    return db.actividades.delete({ where: { id } });
  }
}
