import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { HorarioCurso } from "@/modules/horarios/horario.entity";

export class HorarioRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.horarios_cursoFindManyArgs) {
    const data = await this.prisma.horarios_curso.findMany(params);
    return data.map((item: any) => new HorarioCurso(item));
  }

  static async count(where?: Prisma.horarios_cursoWhereInput) {
    return this.prisma.horarios_curso.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.horarios_curso.findUnique({
      where: { id },
    });
    return data ? new HorarioCurso(data) : null;
  }

  static async create(data: Prisma.horarios_cursoUncheckedCreateInput) {
    const result = await this.prisma.horarios_curso.create({ data });
    return new HorarioCurso(result);
  }

  static async update(
    id: string,
    data: Prisma.horarios_cursoUncheckedUpdateInput,
  ) {
    const result = await this.prisma.horarios_curso.update({
      where: { id },
      data,
    });
    return new HorarioCurso(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.horarios_curso.delete({
      where: { id },
    });
    return new HorarioCurso(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.horarios_cursoUpdateManyArgs["data"],
  ) {
    return this.prisma.horarios_curso.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
