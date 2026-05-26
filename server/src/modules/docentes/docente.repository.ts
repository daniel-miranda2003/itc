import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Docente } from "@/modules/docentes/docente.entity";

export class DocenteRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.docentesFindManyArgs) {
    const data = await this.prisma.docentes.findMany(params);
    return data.map((item: any) => new Docente(item));
  }

  static async count(where?: Prisma.docentesWhereInput) {
    return this.prisma.docentes.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.docentes.findFirst({ where: { id } });
    return data ? new Docente(data) : null;
  }

  static async findByCI(ci: string) {
    const data = await this.prisma.docentes.findFirst({ where: { ci } });
    return data ? new Docente(data) : null;
  }

  static async findByEmail(correo: string) {
    const data = await this.prisma.docentes.findFirst({ where: { correo } });
    return data ? new Docente(data) : null;
  }

  static async create(data: Prisma.docentesCreateInput) {
    const result = await this.prisma.docentes.create({ data });
    return new Docente(result);
  }

  static async update(id: string, data: Prisma.docentesUpdateInput) {
    const result = await this.prisma.docentes.update({ where: { id }, data });
    return new Docente(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.docentesUpdateManyMutationInput,
  ) {
    return this.prisma.docentes.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }

  static async delete(id: string) {
    const result = await this.prisma.docentes.delete({ where: { id } });
    return new Docente(result);
  }
}
