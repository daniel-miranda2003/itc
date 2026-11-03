import { db } from "@/config/db";

export class DocentePanelRepository {
  static async findParalelosByDocenteId(docenteId: string) {
    return db.paralelos.findMany({
      where: {
        docenteId,
        estado: true,
        cursos: {
          estado: true,
          periodos_academicos: { esActual: true },
        },
      },
      include: {
        cursos: {
          include: {
            modalidades: { select: { nombre: true } },
            programas: { select: { nombre: true } },
            periodos_academicos: { select: { nombre: true } },
          },
        },
        _count: { select: { matriculas: { where: { estado: true } } } },
      },
      orderBy: [{ cursos: { nombre: "asc" } }, { nombre: "asc" }],
    });
  }

  static async findHorariosByDocenteId(docenteId: string) {
    return db.horarios_curso.findMany({
      where: {
        paralelos: {
          docenteId,
          estado: true,
          cursos: {
            estado: true,
            periodos_academicos: { esActual: true },
          },
        },
      },
      include: {
        aulas: { select: { id: true, nombre: true, codigo: true } },
        paralelos: {
          select: {
            id: true,
            nombre: true,
            codigo: true,
            cursoId: true,
            cursos: { select: { nombre: true } },
          },
        },
      },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });
  }

  static async findParaleloById(paraleloId: string) {
    return db.paralelos.findUnique({
      where: { id: paraleloId },
      include: {
        cursos: {
          include: {
            modalidades: { select: { nombre: true } },
            programas: { select: { nombre: true } },
            periodos_academicos: { select: { nombre: true, esActual: true } },
          },
        },
      },
    });
  }

  static async findHorariosByParaleloId(paraleloId: string) {
    return db.horarios_curso.findMany({
      where: { paraleloId },
      include: {
        aulas: { select: { id: true, nombre: true, codigo: true } },
      },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });
  }

  static async findEstudiantesByParaleloId(paraleloId: string) {
    return db.matriculas.findMany({
      where: { paraleloId, estado: true },
      include: {
        estudiantes: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            segundoApellido: true,
            ci: true,
            correo: true,
            telefono: true,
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

  static async findActividadesByDocenteId(docenteId: string) {
    return db.actividades.findMany({
      where: {
        docenteId,
        estado: true,
        paralelos: {
          cursos: { periodos_academicos: { esActual: true } },
        },
      },
      include: {
        paralelos: { select: { nombre: true } },
      },
      orderBy: { fechaEntrega: "asc" },
    });
  }
}
