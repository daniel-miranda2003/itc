import { db } from "@/config/db";

export class ReporteRepository {
  private static readonly prisma = db;

  static async findPeriodos() {
    return this.prisma.periodos_academicos.findMany({
      orderBy: { fechaInicio: "desc" },
      select: {
        id: true,
        nombre: true,
        fechaInicio: true,
        fechaFin: true,
        estado: true,
        esActual: true,
      },
    });
  }

  static async findCursosByPeriodo(periodoId: string) {
    return this.prisma.cursos.findMany({
      where: { periodoId, estado: true },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    });
  }

  static async findParalelosByCurso(cursoId: string) {
    return this.prisma.paralelos.findMany({
      where: { cursoId },
      orderBy: { codigo: "asc" },
      select: { id: true, nombre: true, codigo: true },
    });
  }

  static async findParalelosByPeriodo(periodoId: string) {
    return this.prisma.paralelos.findMany({
      where: { cursos: { periodoId } },
      orderBy: [{ cursos: { nombre: "asc" } }, { codigo: "asc" }],
      select: {
        id: true,
        nombre: true,
        codigo: true,
        cursos: { select: { nombre: true } },
      },
    });
  }

  static async findMatriculados(params: {
    periodoId: string;
    cursoId?: string;
    paraleloId?: string;
    estado?: string;
  }) {
    const { periodoId, cursoId, paraleloId, estado } = params;

    const estadoFilter =
      estado === "activo" ? true : estado === "inactivo" ? false : undefined;

    return this.prisma.matriculas.findMany({
      where: {
        paralelos: {
          cursos: {
            periodoId,
            ...(cursoId ? { id: cursoId } : {}),
          },
        },
        ...(paraleloId ? { paraleloId } : {}),
        ...(estadoFilter !== undefined ? { estado: estadoFilter } : {}),
      },
      include: {
        estudiantes: true,
        paralelos: {
          include: {
            cursos: {
              include: {
                periodos_academicos: { select: { id: true, nombre: true } },
                programas: { select: { id: true, nombre: true } },
                politicas_calificacion: true,
              },
            },
            docentes: {
              select: {
                id: true,
                nombre: true,
                apellido: true,
                segundoApellido: true,
              },
            },
          },
        },
      },
      orderBy: [
        { paralelos: { cursos: { nombre: "asc" } } },
        { estudiantes: { apellido: "asc" } },
      ],
    });
  }

  static async findAprobacionPorParalelos(paraleloIds: string[]): Promise<
    Record<
      string,
      Record<
        string,
        {
          aprobado: boolean;
          notaFinal: number;
          pctAsistencia: number;
          notaMin: number;
          asistenciaMin: number;
          apruebaNota: boolean;
          apruebaAsistencia: boolean;
        }
      >
    >
  > {
    if (paraleloIds.length === 0) return {};

    const [paralelos, actividades, asistencias] = await Promise.all([
      this.prisma.paralelos.findMany({
        where: { id: { in: paraleloIds } },
        include: { cursos: { include: { politicas_calificacion: true } } },
      }),
      this.prisma.actividades.findMany({
        where: {
          paraleloId: { in: paraleloIds },
          publicada: true,
          estado: true,
        },
      }),
      this.prisma.asistencias.findMany({
        where: { paraleloId: { in: paraleloIds } },
      }),
    ]);

    const calificaciones =
      actividades.length > 0
        ? await this.prisma.calificaciones.findMany({
            where: {
              actividadId: { in: actividades.map((a) => a.id) },
              publicada: true,
            },
          })
        : [];

    const result: Record<
      string,
      Record<
        string,
        {
          aprobado: boolean;
          notaFinal: number;
          pctAsistencia: number;
          notaMin: number;
          asistenciaMin: number;
          apruebaNota: boolean;
          apruebaAsistencia: boolean;
        }
      >
    > = {};

    for (const paralelo of paralelos) {
      const pid = paralelo.id;
      const notaMin = Number(
        paralelo.cursos.politicas_calificacion?.puntajeMinAprobacion ?? 51,
      );
      const asistenciaMin = Number(
        paralelo.cursos.politicas_calificacion?.asistenciaMinPct ?? 70,
      );

      const actParalelo = actividades.filter((a) => a.paraleloId === pid);
      const asistParalelo = asistencias.filter((a) => a.paraleloId === pid);

      const fechasUnicas = new Set(
        asistParalelo.map((a) => a.fecha.toISOString().split("T")[0]),
      );
      const totalClases = fechasUnicas.size;

      const estudianteIds = new Set<string>([
        ...asistParalelo.map((a) => a.estudianteId),
        ...calificaciones
          .filter((c) => actParalelo.some((a) => a.id === c.actividadId))
          .map((c) => c.estudianteId),
      ]);

      result[pid] = {};

      for (const estudianteId of estudianteIds) {
        let promedioPonderado = 0;
        for (const act of actParalelo) {
          const cal = calificaciones.find(
            (c) => c.actividadId === act.id && c.estudianteId === estudianteId,
          );
          const puntaje = cal ? Number(cal.puntaje) : 0;
          const peso = act.pesoPct ? Number(act.pesoPct) / 100 : 0;
          promedioPonderado += puntaje * peso;
        }
        const notaFinal = Math.round(promedioPonderado * 100) / 100;

        const asistEst = asistParalelo.filter(
          (a) => a.estudianteId === estudianteId,
        );
        const presentes = asistEst.filter(
          (a) => a.estadoAsistencia === "PRESENTE",
        ).length;
        const tardanzas = asistEst.filter(
          (a) => a.estadoAsistencia === "TARDE",
        ).length;
        const pctAsistencia =
          totalClases > 0
            ? Math.round(((presentes + tardanzas) / totalClases) * 100)
            : 0;

        const apruebaNota =
          actParalelo.length > 0 ? notaFinal >= notaMin : true;
        const apruebaAsistencia =
          totalClases > 0 ? pctAsistencia >= asistenciaMin : true;

        result[pid][estudianteId] = {
          aprobado: apruebaNota && apruebaAsistencia,
          notaFinal,
          pctAsistencia,
          notaMin,
          asistenciaMin,
          apruebaNota,
          apruebaAsistencia,
        };
      }
    }

    return result;
  }

  static async findAsistenciaConsolidada(params: {
    paraleloId: string;
    fechaDesde?: string;
    fechaHasta?: string;
  }) {
    const { paraleloId, fechaDesde, fechaHasta } = params;

    const matriculas = await this.prisma.matriculas.findMany({
      where: { paraleloId, estado: true },
      include: {
        estudiantes: {
          select: {
            id: true,
            ci: true,
            apellido: true,
            segundoApellido: true,
            nombre: true,
          },
        },
      },
      orderBy: [{ estudiantes: { apellido: "asc" } }],
    });

    const asistencias = await this.prisma.asistencias.findMany({
      where: {
        paraleloId,
        ...(fechaDesde || fechaHasta
          ? {
              fecha: {
                ...(fechaDesde ? { gte: new Date(fechaDesde) } : {}),
                ...(fechaHasta ? { lte: new Date(fechaHasta) } : {}),
              },
            }
          : {}),
      },
    });

    const fechasUnicas = new Set(
      asistencias.map((a) => a.fecha.toISOString().split("T")[0]),
    );
    const totalClases = fechasUnicas.size;

    return matriculas.map((m) => {
      const asistenciasEstudiante = asistencias.filter(
        (a) => a.estudianteId === m.estudianteId,
      );
      const presentes = asistenciasEstudiante.filter(
        (a) => a.estadoAsistencia === "PRESENTE",
      ).length;
      const ausentes = asistenciasEstudiante.filter(
        (a) => a.estadoAsistencia === "AUSENTE",
      ).length;
      const tardanzas = asistenciasEstudiante.filter(
        (a) => a.estadoAsistencia === "TARDE",
      ).length;
      const licencias = asistenciasEstudiante.filter(
        (a) => a.estadoAsistencia === "LICENCIA",
      ).length;
      const pctAsistencia =
        totalClases > 0
          ? Math.round(((presentes + tardanzas) / totalClases) * 100)
          : 0;

      return {
        estudiante: m.estudiantes,
        totalClases,
        presentes,
        ausentes,
        tardanzas,
        licencias,
        pctAsistencia,
      };
    });
  }

  static async findCalificacionesFinales(params: { paraleloId: string }) {
    const { paraleloId } = params;

    const paralelo = await this.prisma.paralelos.findUnique({
      where: { id: paraleloId },
      include: {
        cursos: {
          include: {
            politicas_calificacion: true,
          },
        },
      },
    });

    const actividades = await this.prisma.actividades.findMany({
      where: { paraleloId, publicada: true, estado: true },
      orderBy: { creadoEn: "asc" },
    });

    const matriculas = await this.prisma.matriculas.findMany({
      where: { paraleloId, estado: true },
      include: {
        estudiantes: {
          select: {
            id: true,
            ci: true,
            apellido: true,
            segundoApellido: true,
            nombre: true,
          },
        },
      },
      orderBy: [{ estudiantes: { apellido: "asc" } }],
    });

    const calificaciones = await this.prisma.calificaciones.findMany({
      where: {
        actividadId: { in: actividades.map((a) => a.id) },
        publicada: true,
      },
    });

    const notaMinAprobacion = paralelo?.cursos?.politicas_calificacion
      ? Number(paralelo.cursos.politicas_calificacion.puntajeMinAprobacion)
      : 51;

    const filas = matriculas.map((m) => {
      const notasPorActividad: Record<string, number> = {};
      let promedioPonderado = 0;

      for (const act of actividades) {
        const cal = calificaciones.find(
          (c) => c.actividadId === act.id && c.estudianteId === m.estudianteId,
        );
        const puntaje = cal ? Number(cal.puntaje) : 0;
        notasPorActividad[act.id] = puntaje;
        const peso = act.pesoPct ? Number(act.pesoPct) / 100 : 0;
        promedioPonderado += puntaje * peso;
      }

      return {
        estudiante: m.estudiantes,
        notasPorActividad,
        promedioPonderado: Math.round(promedioPonderado * 100) / 100,
        aprobado: promedioPonderado >= notaMinAprobacion,
      };
    });

    return { actividades, filas, notaMinAprobacion };
  }

  static async findDocentesPorPeriodo(periodoId: string) {
    const paralelos = await this.prisma.paralelos.findMany({
      where: { cursos: { periodoId } },
      include: {
        docentes: true,
        cursos: {
          select: {
            id: true,
            nombre: true,
            programas: { select: { nombre: true } },
          },
        },
        _count: { select: { matriculas: { where: { estado: true } } } },
      },
    });

    const docenteMap = new Map<
      string,
      {
        docente: (typeof paralelos)[0]["docentes"];
        cursos: string[];
        paralelos: string[];
        totalEstudiantes: number;
      }
    >();

    for (const p of paralelos) {
      const d = p.docentes;
      if (!docenteMap.has(d.id)) {
        docenteMap.set(d.id, {
          docente: d,
          cursos: [],
          paralelos: [],
          totalEstudiantes: 0,
        });
      }
      const entry = docenteMap.get(d.id)!;
      if (!entry.cursos.includes(p.cursos.nombre)) {
        entry.cursos.push(p.cursos.nombre);
      }
      entry.paralelos.push(p.nombre);
      entry.totalEstudiantes += p._count.matriculas;
    }

    return Array.from(docenteMap.values()).sort((a, b) =>
      a.docente.apellido.localeCompare(b.docente.apellido),
    );
  }

  static async findEstudiantesEnRiesgo(periodoId: string) {
    return this.prisma.alertas_desercion.findMany({
      where: {
        alerta: true,
        paralelos: { cursos: { periodoId } },
      },
      orderBy: { riesgo01: "desc" },
      select: {
        id: true,
        riesgo01: true,
        versionModelo: true,
        creadoEn: true,
        estudiantes: {
          select: {
            nombre: true,
            apellido: true,
            segundoApellido: true,
            ci: true,
            correo: true,
          },
        },
        paralelos: {
          select: {
            nombre: true,
            cursos: { select: { nombre: true } },
          },
        },
      },
    });
  }

  static async findPeriodoById(periodoId: string) {
    return this.prisma.periodos_academicos.findUnique({
      where: { id: periodoId },
      select: { nombre: true },
    });
  }

  static async findResumenEjecutivo(periodoId: string) {
    const periodo = await this.prisma.periodos_academicos.findUnique({
      where: { id: periodoId },
    });

    const [totalMatriculados, totalDocentes, totalCursos, totalParalelos] =
      await Promise.all([
        this.prisma.matriculas.count({
          where: {
            paralelos: { cursos: { periodoId } },
            estado: true,
          },
        }),
        this.prisma.paralelos
          .findMany({
            where: { cursos: { periodoId } },
            select: { docenteId: true },
            distinct: ["docenteId"],
          })
          .then((r) => r.length),
        this.prisma.cursos.count({ where: { periodoId } }),
        this.prisma.paralelos.count({ where: { cursos: { periodoId } } }),
      ]);

    const programas = await this.prisma.programas.findMany({
      where: { cursos: { some: { periodoId } } },
      include: {
        cursos: {
          where: { periodoId },
          include: {
            paralelos: {
              include: {
                _count: {
                  select: { matriculas: { where: { estado: true } } },
                },
              },
            },
          },
        },
      },
    });

    const tablaPrograma = programas.map((prog) => {
      const cursosList = prog.cursos;
      const totalPar = cursosList.reduce(
        (acc, c) => acc + c.paralelos.length,
        0,
      );
      const totalMat = cursosList.reduce(
        (acc, c) =>
          acc + c.paralelos.reduce((a2, p) => a2 + p._count.matriculas, 0),
        0,
      );
      return {
        programa: prog.nombre,
        cursos: cursosList.length,
        paralelos: totalPar,
        matriculados: totalMat,
      };
    });

    const generoData = await this.prisma.matriculas.findMany({
      where: { paralelos: { cursos: { periodoId } }, estado: true },
      select: { estudiantes: { select: { genero: true } } },
    });

    const generoCount = { MASCULINO: 0, FEMENINO: 0, OTRO: 0 };
    for (const m of generoData) {
      const g = m.estudiantes.genero as keyof typeof generoCount;
      if (g in generoCount) generoCount[g]++;
    }

    const turnoData = await this.prisma.paralelos.findMany({
      where: { cursos: { periodoId } },
      select: {
        turno: true,
        _count: { select: { matriculas: { where: { estado: true } } } },
      },
    });

    const turnoCount: Record<string, number> = {};
    for (const p of turnoData) {
      const t = p.turno as string;
      turnoCount[t] = (turnoCount[t] ?? 0) + p._count.matriculas;
    }

    return {
      periodo,
      kpis: { totalMatriculados, totalDocentes, totalCursos, totalParalelos },
      tablaPrograma,
      generoCount,
      turnoCount,
    };
  }
}
