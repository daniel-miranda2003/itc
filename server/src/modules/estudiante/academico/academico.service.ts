import { AcademicoRepository } from "@/modules/estudiante/academico/academico.repository";
import { db } from "@/config/db";
import { type DiaSemana } from "@prisma/client";

const LIMITE_MAXIMO = 100;

export interface PaginacionMovil {
  page?: number;
  limit?: number;
}

export interface CalificacionesMovilOpts extends PaginacionMovil {
  soloActual?: boolean;
}

function aplicarPaginacion(page?: number, limit?: number): { skip?: number; take?: number } {
  if (!(typeof page === "number" && Number.isInteger(page) && page > 0)) return {};
  if (!(typeof limit === "number" && Number.isInteger(limit) && limit > 0)) return {};
  const limite = Math.min(limit, LIMITE_MAXIMO);
  return { skip: (page - 1) * limite, take: limite };
}

export class AcademicoService {
  static async getCursos(estudianteId: string) {
    const matriculas = await AcademicoRepository.findManyMatriculas({
      where: { estudianteId, estado: true },
      select: {
        fechaMatricula: true,
        paralelos: {
          select: {
            codigo: true,
            nombre: true,
            turno: true,
            cursos: {
              select: {
                id: true,
                nombre: true,
                descripcion: true,
                fechaInicio: true,
                fechaFin: true,
                modalidades: { select: { nombre: true } },
                periodos_academicos: {
                  select: { id: true, nombre: true, esActual: true },
                },
              },
            },
            docentes: {
              select: { id: true, nombre: true, apellido: true, segundoApellido: true },
            },
            horarios_curso: {
              select: {
                diaSemana: true,
                horaInicio: true,
                horaFin: true,
                aulas: { select: { nombre: true, codigo: true } },
              },
              orderBy: { diaSemana: "asc" as const },
            },
          },
        },
      },
      orderBy: { fechaMatricula: "desc" as const },
    });

    return matriculas.map((m) => ({
      id: m.paralelos.cursos.id,
      nombre: m.paralelos.cursos.nombre,
      descripcion: m.paralelos.cursos.descripcion,
      fechaInicio: m.paralelos.cursos.fechaInicio,
      fechaFin: m.paralelos.cursos.fechaFin,
      modalidad: m.paralelos.cursos.modalidades.nombre,
      gestion: {
        id: m.paralelos.cursos.periodos_academicos.id,
        nombre: m.paralelos.cursos.periodos_academicos.nombre,
        esActual: m.paralelos.cursos.periodos_academicos.esActual,
      },
      paralelo: {
        codigo: m.paralelos.codigo,
        nombre: m.paralelos.nombre,
        turno: m.paralelos.turno,
      },
      docente: {
        id: m.paralelos.docentes.id,
        nombre: m.paralelos.docentes.nombre,
        apellido: m.paralelos.docentes.apellido,
        segundoApellido: m.paralelos.docentes.segundoApellido,
      },
      horarios: m.paralelos.horarios_curso.map((h: any) => ({
        diaSemana: h.diaSemana,
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
        aula: h.aulas?.nombre ?? null,
        aulaCodigo: h.aulas?.codigo ?? null,
      })),
      fechaInscripcion: m.fechaMatricula,
    }));
  }

  static async getCalificaciones(estudianteId: string, opts: CalificacionesMovilOpts = {}) {
    const { skip, take } = aplicarPaginacion(opts.page, opts.limit);
    const calificaciones = await AcademicoRepository.findManyCalificaciones({
      where: {
        estudianteId,
        estado: true,
        ...(opts.soloActual
          ? {
              actividades: {
                paralelos: {
                  cursos: { periodos_academicos: { esActual: true } },
                },
              },
            }
          : {}),
      },
      select: {
        puntaje: true,
        publicada: true,
        actividades: {
          select: {
            titulo: true,
            tipo: true,
            pesoPct: true,
            fechaEntrega: true,
            paralelos: {
              select: {
                codigo: true,
                cursos: {
                  select: {
                    id: true,
                    nombre: true,
                    periodos_academicos: {
                      select: { id: true, nombre: true, esActual: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: [
        { actividades: { paralelos: { cursos: { periodos_academicos: { fechaInicio: "desc" } } } } },
        { actividades: { paralelos: { cursos: { nombre: "asc" } } } },
        { actividades: { fechaEntrega: "asc" } },
      ],
      skip,
      take,
    });

    const grouped: Record<string, any> = {};

    for (const cal of calificaciones) {
      const act = cal.actividades;
      const curso = act.paralelos.cursos;
      const gestion = curso.periodos_academicos;
      const key = `${gestion.id}-${curso.id}-${act.paralelos.codigo}`;

      if (!grouped[key]) {
        grouped[key] = {
          gestion: { id: gestion.id, nombre: gestion.nombre, esActual: gestion.esActual },
          curso: { id: curso.id, nombre: curso.nombre },
          paralelo: act.paralelos.codigo,
          promedio: 0,
          actividades: [],
        };
      }

      grouped[key].actividades.push({
        titulo: act.titulo,
        tipo: act.tipo,
        pesoPct: act.pesoPct ? Number(act.pesoPct) : null,
        puntaje: Number(cal.puntaje),
        fechaEntrega: act.fechaEntrega,
        publicada: cal.publicada,
      });
    }

    for (const key of Object.keys(grouped)) {
      const g = grouped[key];
      const scores = g.actividades.filter((a: any) => a.publicada).map((a: any) => a.puntaje);
      g.promedio = scores.length > 0 ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : 0;
    }

    return Object.values(grouped);
  }

  static async getAsistencias(estudianteId: string, opts: PaginacionMovil = {}) {
    const { skip, take } = aplicarPaginacion(opts.page, opts.limit);
    const asistencias = await AcademicoRepository.findManyAsistencias({
      where: { estudianteId },
      select: {
        fecha: true,
        estadoAsistencia: true,
        entradaEn: true,
        salidaEn: true,
        justificacion: true,
        paralelos: {
          select: {
            codigo: true,
            cursos: {
              select: {
                id: true,
                nombre: true,
                periodos_academicos: {
                  select: { id: true, nombre: true, esActual: true },
                },
              },
            },
          },
        },
      },
      orderBy: [
        { paralelos: { cursos: { periodos_academicos: { fechaInicio: "desc" } } } },
        { paralelos: { cursos: { nombre: "asc" } } },
        { fecha: "desc" as const },
      ],
      skip,
      take,
    });

    const grouped: Record<string, any> = {};

    for (const a of asistencias) {
      const curso = a.paralelos.cursos;
      const gestion = curso.periodos_academicos;
      const key = `${gestion.id}-${curso.id}-${a.paralelos.codigo}`;

      if (!grouped[key]) {
        grouped[key] = {
          gestion: { id: gestion.id, nombre: gestion.nombre, esActual: gestion.esActual },
          curso: { id: curso.id, nombre: curso.nombre },
          paralelo: a.paralelos.codigo,
          total: 0,
          presente: 0,
          ausente: 0,
          licencia: 0,
          tarde: 0,
          registros: [],
        };
      }

      grouped[key].total++;
      const estado = a.estadoAsistencia.toLowerCase();
      if (estado === "presente" || estado === "ausente" || estado === "licencia" || estado === "tarde") {
        grouped[key][estado]++;
      }
      grouped[key].registros.push({
        fecha: a.fecha,
        estado: a.estadoAsistencia,
        entradaEn: a.entradaEn,
        salidaEn: a.salidaEn,
        justificacion: a.justificacion,
      });
    }

    return Object.values(grouped);
  }

  static async getRendimiento(estudianteId: string) {
    const calificaciones = await AcademicoRepository.findManyCalificaciones({
      where: { estudianteId, estado: true, publicada: true },
      select: {
        puntaje: true,
        actividades: {
          select: {
            paralelos: {
              select: {
                cursos: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    const asistencias = await AcademicoRepository.findManyAsistencias({
      where: { estudianteId },
      select: {
        estadoAsistencia: true,
        paralelos: {
          select: {
            cursos: { select: { id: true } },
          },
        },
      },
    });

    const asisGrouped: Record<string, { total: number; presentes: number }> = {};
    for (const a of asistencias) {
      const key = a.paralelos.cursos.id;
      if (!asisGrouped[key]) asisGrouped[key] = { total: 0, presentes: 0 };
      asisGrouped[key].total++;
      if (a.estadoAsistencia === "PRESENTE") asisGrouped[key].presentes++;
    }

    const notasGrouped: Record<string, number[]> = {};
    let allScores: number[] = [];

    for (const cal of calificaciones) {
      const cursoId = cal.actividades.paralelos.cursos.id;
      const score = Number(cal.puntaje);
      if (!notasGrouped[cursoId]) notasGrouped[cursoId] = [];
      notasGrouped[cursoId].push(score);
      allScores.push(score);
    }

    const promedioGeneral = allScores.length > 0
      ? allScores.reduce((a, b) => a + b, 0) / allScores.length
      : 0;

    const cursosData = await AcademicoRepository.findManyMatriculas({
      where: { estudianteId, estado: true },
      select: {
        paralelos: {
          select: {
            codigo: true,
            cursos: {
              select: {
                id: true,
                nombre: true,
                periodos_academicos: { select: { nombre: true } },
              },
            },
          },
        },
      },
    });

    const cursosRendimiento = cursosData.map((m) => {
      const cursoId = m.paralelos.cursos.id;
      const scores = notasGrouped[cursoId] || [];
      const asis = asisGrouped[cursoId] || { total: 0, presentes: 0 };

      return {
        curso: {
          id: cursoId,
          nombre: m.paralelos.cursos.nombre,
          gestion: m.paralelos.cursos.periodos_academicos.nombre,
        },
        paralelo: m.paralelos.codigo,
        promedio: scores.length > 0
          ? scores.reduce((a, b) => a + b, 0) / scores.length
          : null,
        actividadesEvaluadas: scores.length,
        asistencia: asis.total > 0
          ? Math.round((asis.presentes / asis.total) * 100)
          : null,
        totalClases: asis.total,
      };
    });

    return {
      promedioGeneral: Math.round(promedioGeneral * 100) / 100,
      totalCursos: cursosData.length,
      totalActividadesEvaluadas: allScores.length,
      cursos: cursosRendimiento,
    };
  }

  static async registrarTokenFcm(estudianteId: string, token: string) {
    await db.estudiantes.update({
      where: { id: estudianteId },
      data: { appTokenFcm: token, actualizadoEn: new Date() },
    });
  }

  static async getHorarioHoy(estudianteId: string) {
    const dias = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];
    const hoy = new Date();
    const diaSemana = dias[hoy.getDay()] as DiaSemana;

    const matriculas = await AcademicoRepository.findManyMatriculas({
      where: {
        estudianteId,
        estado: true,
        paralelos: {
          cursos: {
            fechaInicio: { lte: hoy },
            OR: [{ fechaFin: { equals: null } }, { fechaFin: { gte: hoy } }],
          },
        },
      },
      select: {
        paralelos: {
          select: {
            codigo: true,
            turno: true,
            cursos: {
              select: { nombre: true },
            },
            horarios_curso: {
              where: { diaSemana },
              select: {
                horaInicio: true,
                horaFin: true,
                aulas: { select: { nombre: true, codigo: true } },
              },
              orderBy: { horaInicio: "asc" as const },
            },
            docentes: {
              select: { id: true, nombre: true, apellido: true },
            },
          },
        },
      },
    });

    const horarios = matriculas.flatMap((m) =>
      m.paralelos.horarios_curso.map((h: any) => ({
        curso: m.paralelos.cursos.nombre,
        paralelo: m.paralelos.codigo,
        turno: m.paralelos.turno,
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
        aula: h.aulas?.nombre ?? null,
        aulaCodigo: h.aulas?.codigo ?? null,
        docente: {
          nombre: m.paralelos.docentes.nombre,
          apellido: m.paralelos.docentes.apellido,
        },
      })),
    );

    return {
      diaSemana,
      fecha: hoy,
      horarios: horarios.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
    };
  }
}
