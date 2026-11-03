import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class AuthRepository {
  private static readonly prisma = db;

  static async findManyEstudiantes(args: Prisma.estudiantesFindManyArgs) {
    return this.prisma.estudiantes.findMany(args);
  }

  static async findFirstEstudiante(args: Prisma.estudiantesFindFirstArgs) {
    return this.prisma.estudiantes.findFirst(args);
  }

  static async findUniqueEstudiante(args: Prisma.estudiantesFindUniqueArgs) {
    return this.prisma.estudiantes.findUnique(args);
  }

  static async updateEstudiante(args: Prisma.estudiantesUpdateArgs) {
    return this.prisma.estudiantes.update(args);
  }

  static async findManyMfaCodigos(args: Prisma.mfa_codigosFindManyArgs) {
    return this.prisma.mfa_codigos.findMany(args);
  }

  static async updateMfaCodigo(args: Prisma.mfa_codigosUpdateArgs) {
    return this.prisma.mfa_codigos.update(args);
  }

  static async createMfaCodigo(args: Prisma.mfa_codigosCreateArgs) {
    return this.prisma.mfa_codigos.create(args);
  }

  static async findManyContactos(
    args: Prisma.contactos_estudianteFindManyArgs,
  ) {
    return this.prisma.contactos_estudiante.findMany(args);
  }
}
