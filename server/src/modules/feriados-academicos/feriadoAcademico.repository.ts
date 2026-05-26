import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { FeriadoAcademico } from "@/modules/feriados-academicos/feriadoAcademico.entity";

export class FeriadoAcademicoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.feriados_academicosFindManyArgs) {
    const data = await this.prisma.feriados_academicos.findMany(params);
    return data.map((item: any) => new FeriadoAcademico(item));
  }

  static async count(where?: Prisma.feriados_academicosWhereInput) {
    return this.prisma.feriados_academicos.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.feriados_academicos.findUnique({
      where: { id },
    });
    return data ? new FeriadoAcademico(data) : null;
  }

  static async create(data: Prisma.feriados_academicosCreateInput) {
    const result = await this.prisma.feriados_academicos.create({ data });
    return new FeriadoAcademico(result);
  }

  static async update(id: string, data: Prisma.feriados_academicosUpdateInput) {
    const result = await this.prisma.feriados_academicos.update({
      where: { id },
      data,
    });
    return new FeriadoAcademico(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.feriados_academicos.delete({
      where: { id },
    });
    return new FeriadoAcademico(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.feriados_academicosUpdateManyArgs["data"],
  ) {
    return this.prisma.feriados_academicos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
