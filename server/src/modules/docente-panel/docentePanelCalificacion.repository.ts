import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class CalificacionRepository {
  static async findMany(params: Prisma.calificacionesFindManyArgs) {
    return db.calificaciones.findMany(params);
  }

  static async upsert(args: Prisma.calificacionesUpsertArgs) {
    return db.calificaciones.upsert(args);
  }

  static async findActividadById(id: string) {
    return db.actividades.findUnique({
      where: { id },
      include: {
        paralelos: {
          select: {
            id: true,
            nombre: true,
            codigo: true,
            cursoId: true,
            docenteId: true,
          },
        },
      },
    });
  }

  static async findPoliticasByCursoId(cursoId: string) {
    return db.politicas_calificacion.findUnique({ where: { cursoId } });
  }

  static async findEstudiantesByParalelo(paraleloId: string) {
    return db.matriculas.findMany({
      where: { paraleloId, estado: true },
      include: {
        estudiantes: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            segundoApellido: true,
            imagen: true,
          },
        },
      },
      orderBy: [
        { estudiantes: { apellido: "asc" } },
        { estudiantes: { nombre: "asc" } },
      ],
    });
  }
}
