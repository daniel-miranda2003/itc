import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Curso } from "@/modules/cursos/curso.entity";

export class CursoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.cursosFindManyArgs) {
    const data = await this.prisma.cursos.findMany(params);
    return data.map((item: any) => new Curso(item));
  }

  static async count(where?: Prisma.cursosWhereInput) {
    return this.prisma.cursos.count({ where });
  }

  static async findFirst(args: Prisma.cursosFindFirstArgs) {
    const data = await this.prisma.cursos.findFirst(args);
    return data ? new Curso(data) : null;
  }

  static async findUnique(args: Prisma.cursosFindUniqueArgs) {
    const data = await this.prisma.cursos.findUnique(args);
    return data ? new Curso(data) : null;
  }

  static async create(
    args: Prisma.cursosCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    const result = await client.cursos.create(args);
    return new Curso(result);
  }

  static async update(
    args: Prisma.cursosUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    const result = await client.cursos.update(args);
    return new Curso(result);
  }

  static async updateMany(args: Prisma.cursosUpdateManyArgs) {
    return this.prisma.cursos.updateMany(args);
  }

  static async createParalelo(
    args: Prisma.paralelosCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    const result = await client.paralelos.create(args);
    return new Curso(result);
  }

  static async updateParalelo(
    args: Prisma.paralelosUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    const result = await client.paralelos.update(args);
    return new Curso(result);
  }

  static async upsertPolitica(
    args: Prisma.politicas_calificacionUpsertArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.politicas_calificacion.upsert(args);
  }

  static async findManyHorarios(
    args: Prisma.horarios_cursoFindManyArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.horarios_curso.findMany(args);
  }

  static async createHorario(
    args: Prisma.horarios_cursoCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.horarios_curso.create(args);
  }

  static async updateHorario(
    args: Prisma.horarios_cursoUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.horarios_curso.update(args);
  }

  static async deleteHorario(
    args: Prisma.horarios_cursoDeleteArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.horarios_curso.delete(args);
  }

  static async deleteManyHorarios(
    args: Prisma.horarios_cursoDeleteManyArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.horarios_curso.deleteMany(args);
  }

  static async findManyParalelos(
    args: Prisma.paralelosFindManyArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.paralelos.findMany(args);
  }

  static async deleteParalelo(
    args: Prisma.paralelosDeleteArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.paralelos.delete(args);
  }

  static async transaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ) {
    return this.prisma.$transaction(fn);
  }
}
