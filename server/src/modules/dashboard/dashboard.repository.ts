import { db } from "@/config/db";

export class DashboardRepository {
  private static readonly prisma = db;

  static async kpiReales(periodoId: string) {
    const matriculas = await this.prisma.matriculas.findMany({
      where: {
        estado: true,
        paralelos: { cursos: { periodoId } },
      },
      select: { estudianteId: true },
    });

    const estudianteIds = [...new Set(matriculas.map((m: any) => m.estudianteId))];

    const [
      totalAsistencias,
      presentes,
      promedioCalif,
      enRiesgo,
      matriculasEsteMes,
      paralelosActivos,
      aprobadosCount,
      evaluadosCount,
      actividadesPendientes,
    ] = await Promise.all([
      this.prisma.asistencias.count({
        where: { paralelos: { cursos: { periodoId } } },
      }),
      this.prisma.asistencias.count({
        where: {
          estadoAsistencia: "PRESENTE",
          paralelos: { cursos: { periodoId } },
        },
      }),
      this.prisma.calificaciones.aggregate({
        _avg: { puntaje: true },
        where: {
          actividades: {
            publicada: true,
            paralelos: { cursos: { periodoId } },
          },
        },
      }),
      this.prisma.alertas_desercion.count({
        where: { alerta: true, paralelos: { cursos: { periodoId } } },
      }),
      this.prisma.matriculas.count({
        where: {
          paralelos: { cursos: { periodoId } },
          creadoEn: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      this.prisma.paralelos.count({
        where: { estado: true, cursos: { periodoId } },
      }),
      this.prisma.calificaciones.count({
        where: {
          puntaje: { gte: 51 },
          actividades: {
            publicada: true,
            paralelos: { cursos: { periodoId } },
          },
        },
      }),
      this.prisma.calificaciones.count({
        where: {
          puntaje: { gt: 0 },
          actividades: {
            publicada: true,
            paralelos: { cursos: { periodoId } },
          },
        },
      }),
      this.prisma.actividades.count({
        where: { publicada: false, fechaEntrega: { lt: new Date() } },
      }),
    ]);

    const tasaAsistencia = totalAsistencias > 0
      ? Math.round((presentes / totalAsistencias) * 1000) / 10
      : 0;

    const promedioCalificaciones = promedioCalif._avg.puntaje
      ? Math.round(Number(promedioCalif._avg.puntaje) * 10) / 10
      : 0;

    const tasaAprobacion = evaluadosCount > 0
      ? Math.round((aprobadosCount / evaluadosCount) * 1000) / 10
      : 0;

    return {
      totalEstudiantes: estudianteIds.length,
      tasaAsistencia,
      promedioCalificaciones,
      estudiantesEnRiesgo: enRiesgo,
      nuevasMatriculas: matriculasEsteMes,
      paralelosActivos,
      tasaAprobacion,
      actividadesPendientes,
      deltaEstudiantes: 0,
      deltaAsistencia: 0,
      deltaAprobacion: 0,
    };
  }

  static async asistenciaSemanalReal(periodoId: string) {
    const registros = await this.prisma.asistencias.findMany({
      where: {
        paralelos: { cursos: { periodoId } },
      },
      select: {
        estadoAsistencia: true,
        fecha: true,
      },
    });

    const semanaMap = new Map<string, { presente: number; tarde: number; ausente: number; licencia: number }>();

    for (const r of registros) {
      const d = new Date(r.fecha);
      const inicioSemana = new Date(d);
      inicioSemana.setDate(d.getDate() - d.getDay() + 1);
      const key = `Sem ${Math.ceil((inicioSemana.getTime() - new Date(inicioSemana.getFullYear(), 0, 1).getTime()) / 604800000)}`;
      if (!semanaMap.has(key)) {
        semanaMap.set(key, { presente: 0, tarde: 0, ausente: 0, licencia: 0 });
      }
      const s = semanaMap.get(key)!;
      if (r.estadoAsistencia === "PRESENTE") s.presente++;
      else if (r.estadoAsistencia === "TARDE") s.tarde++;
      else if (r.estadoAsistencia === "AUSENTE") s.ausente++;
      else if (r.estadoAsistencia === "LICENCIA") s.licencia++;
    }

    return Array.from(semanaMap.entries()).map(([semana, datos]) => ({
      semana,
      ...datos,
    }));
  }

  static async distribucionRiesgoReal(periodoId: string) {
    // Get all enrolled student IDs for this period
    const matriculas = await this.prisma.matriculas.findMany({
      where: {
        estado: true,
        paralelos: { cursos: { periodoId } },
      },
      select: { estudianteId: true },
    });
    const estudianteIds = [...new Set(matriculas.map((m: any) => m.estudianteId))];
    const totalEstudiantes = estudianteIds.length;

    if (totalEstudiantes === 0) {
      return { sinRiesgo: 0, enRiesgo: 0, sinPrediccion: 0 };
    }

    // Get cursoIds for this period (predicciones_riesgo has no direct relation to cursos)
    const cursosDelPeriodo = await this.prisma.cursos.findMany({
      where: { periodoId },
      select: { id: true },
    });
    const cursoIds = cursosDelPeriodo.map((c: any) => c.id);

    // Get the latest prediction per student for courses in this period
    const predicciones = await this.prisma.predicciones_riesgo.findMany({
      where: {
        estudianteId: { in: estudianteIds },
        cursoId: { in: cursoIds },
      },
      orderBy: { creadoEn: "desc" },
      distinct: ["estudianteId"],
      select: {
        estudianteId: true,
        riesgo01: true,
        alerta: true,
      },
    });

    const conPrediccion = predicciones.length;
    const enRiesgo = predicciones.filter((p: any) => p.alerta === true).length;
    const sinRiesgo = conPrediccion - enRiesgo;
    const sinPrediccion = totalEstudiantes - conPrediccion;

    return { sinRiesgo, enRiesgo, sinPrediccion };
  }

  static async rendimientoProgramasReal(periodoId: string) {
    const programas = await this.prisma.programas.findMany({
      select: {
        nombre: true,
        cursos: {
          where: { periodoId },
          select: {
            paralelos: {
              select: { id: true },
            },
          },
        },
      },
    });

    const result = [];
    for (const p of programas) {
      const paraleloIds = (p as any).cursos.flatMap((c: any) =>
        c.paralelos.map((par: any) => par.id),
      );

      if (paraleloIds.length === 0) continue;

      const califs = await this.prisma.calificaciones.aggregate({
        _avg: { puntaje: true },
        _count: true,
        where: {
          actividades: {
            publicada: true,
            paraleloId: { in: paraleloIds },
          },
        },
      });

      result.push({
        programa: p.nombre,
        promedio: califs._avg.puntaje
          ? Math.round(Number(califs._avg.puntaje) * 10) / 10
          : 0,
        totalEstudiantes: califs._count,
      });
    }

    return result;
  }

  static async matriculasHistoricoReal() {
    const periodos = await this.prisma.periodos_academicos.findMany({
      orderBy: { fechaInicio: "asc" },
      select: {
        nombre: true,
        cursos: {
          select: {
            paralelos: {
              select: {
                _count: { select: { matriculas: true } },
              },
            },
          },
        },
      },
    });

    return periodos.map((p: any) => ({
      periodo: p.nombre,
      activas: p.cursos.reduce(
        (sum: number, c: any) => sum + c.paralelos.reduce(
          (s: number, par: any) => s + par._count.matriculas, 0,
        ), 0,
      ),
      bajas: 0,
    }));
  }

  static async alertasReales(periodoId: string, limit: number) {
    const alertas = await this.prisma.alertas_desercion.findMany({
      where: { alerta: true, paralelos: { cursos: { periodoId } } },
      orderBy: { riesgo01: "desc" },
      take: limit,
      select: {
        id: true,
        estudianteId: true,
        riesgo01: true,
        creadoEn: true,
        estudiantes: {
          select: {
            nombre: true,
            apellido: true,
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

    return alertas.map((a: any) => ({
      id: a.id,
      estudianteId: a.estudianteId,
      nombreEstudiante: `${a.estudiantes?.apellido || ""} ${a.estudiantes?.nombre || ""}`.trim(),
      paralelo: a.paralelos?.nombre || "",
      curso: a.paralelos?.cursos?.nombre || "",
      riesgo01: a.riesgo01,
      creadoEn: a.creadoEn,
    }));
  }

  static async estadisticasReales(periodoId: string) {
    const cursos = periodoId
      ? await this.prisma.cursos.findMany({ where: { periodoId }, select: { id: true } })
      : [];
    if (periodoId && cursos.length === 0) {
      return {
        totalPredicciones: 0,
        distribucionRiesgo: { sinRiesgo: 0, bajo: 0, medio: 0, alto: 0, critico: 0 },
        causasPrincipales: [],
        actividadReciente: [],
      };
    }

    const where = periodoId ? { cursoId: { in: cursos.map((curso) => curso.id) } } : {};
    const ultimaPrediccion = await this.prisma.predicciones_riesgo.findFirst({
      where,
      orderBy: { creadoEn: "desc" },
      select: { versionModelo: true },
    });
    const predicciones = ultimaPrediccion
      ? await this.prisma.predicciones_riesgo.findMany({
          where: { ...where, versionModelo: ultimaPrediccion.versionModelo },
          select: {
            riesgo01: true,
            razones: true,
            creadoEn: true,
            versionModelo: true,
          },
        })
      : [];

    const distribucionRiesgo = { sinRiesgo: 0, bajo: 0, medio: 0, alto: 0, critico: 0 };
    const contribucionMap = new Map<string, { suma: number; muestras: number }>();
    for (const p of predicciones) {
      if (p.riesgo01 < 0.2) distribucionRiesgo.sinRiesgo++;
      else if (p.riesgo01 < 0.4) distribucionRiesgo.bajo++;
      else if (p.riesgo01 < 0.6) distribucionRiesgo.medio++;
      else if (p.riesgo01 < 0.8) distribucionRiesgo.alto++;
      else distribucionRiesgo.critico++;

      if (Array.isArray(p.razones)) {
        for (const razon of p.razones as any[]) {
          if (typeof razon.feature !== "string" || typeof razon.contribucion !== "number") continue;
          const actual = contribucionMap.get(razon.feature) ?? { suma: 0, muestras: 0 };
          actual.suma += Math.abs(razon.contribucion);
          actual.muestras++;
          contribucionMap.set(razon.feature, actual);
        }
      }
    }

    const causasPrincipales = Array.from(contribucionMap.entries())
      .map(([feature, datos]) => ({
        feature,
        contribucion: datos.suma / datos.muestras,
        muestras: datos.muestras,
      }))
      .sort((a, b) => b.contribucion - a.contribucion);

    return {
      totalPredicciones: predicciones.length,
      distribucionRiesgo,
      causasPrincipales,
      actividadReciente: ultimaPrediccion && predicciones.length > 0
        ? [{
            fecha: predicciones[0].creadoEn.toISOString(),
            tipo: "prediccion" as const,
            descripcion: `${predicciones.length} predicciones generadas (${ultimaPrediccion.versionModelo})`,
          }]
        : [],
    };
  }

  static async metricasModelo() {
    const ultimaPrediccion = await this.prisma.predicciones_riesgo.findFirst({
      orderBy: { creadoEn: "desc" },
      select: {
        versionModelo: true,
        creadoEn: true,
        contaminacion: true,
        umbral: true,
      },
    });
    const versionModelo = ultimaPrediccion?.versionModelo ?? "";
    const modelo = versionModelo
      ? await this.prisma.modelos_iforest.findUnique({ where: { version: versionModelo } })
      : null;
    const where = { versionModelo };

    const [totalPredicciones, totalAlertas, sinRiesgo, bajo, medio, alto, critico] = await Promise.all([
      this.prisma.predicciones_riesgo.count({ where }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, alerta: true } }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, riesgo01: { lt: 0.2 } } }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, riesgo01: { gte: 0.2, lt: 0.4 } } }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, riesgo01: { gte: 0.4, lt: 0.6 } } }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, riesgo01: { gte: 0.6, lt: 0.8 } } }),
      this.prisma.predicciones_riesgo.count({ where: { ...where, riesgo01: { gte: 0.8 } } }),
    ]);

    return {
      modeloVersion: ultimaPrediccion?.versionModelo ?? null,
      fechaUltimaPrediccion: ultimaPrediccion?.creadoEn?.toISOString() ?? null,
      sincronizadoEn: modelo?.sincronizadoEn?.toISOString() ?? ultimaPrediccion?.creadoEn?.toISOString() ?? null,
      duracionInferencia: modelo?.duracionInferencia ?? null,
      contaminacion: modelo?.contaminacion ?? ultimaPrediccion?.contaminacion ?? null,
      umbral: modelo?.umbral ?? ultimaPrediccion?.umbral ?? null,
      algoritmo: "Isolation Forest",
      nEstimators: 100,
      totalVariables: modelo?.caracteristicas?.split(",").filter(Boolean).length ?? 14,
      totalPredicciones,
      totalAlertas,
      distribucionRiesgo: { sinRiesgo, bajo, medio, alto, critico },
    };
  }

  static async programasPrediccion(periodoId: string) {
    return this.prisma.programas.findMany({
      where: {
        estado: true,
        cursos: {
          some: { periodoId, paralelos: { some: { estado: true } } },
        },
      },
      orderBy: { nombre: "asc" },
      select: { id: true, codigo: true, nombre: true },
    });
  }

  static async cursosPrediccion(periodoId: string, programaId: string) {
    return this.prisma.cursos.findMany({
      where: {
        periodoId,
        programaId,
        estado: true,
        paralelos: { some: { estado: true } },
      },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true },
    });
  }

  static async paralelosPrediccion(cursoId?: string) {
    const where: any = { estado: true };
    if (cursoId) where.cursoId = cursoId;
    const paralelos = await this.prisma.paralelos.findMany({
      where,
      select: {
        id: true,
        codigo: true,
        nombre: true,
        turno: true,
        cursos: {
          select: {
            id: true,
            nombre: true,
            periodoId: true,
            programaId: true,
            periodos_academicos: { select: { nombre: true } },
            programas: { select: { nombre: true } },
          },
        },
      },
      orderBy: { creadoEn: "desc" },
    });
    return paralelos.map((p: any) => ({
      id: p.id,
      codigo: p.codigo,
      nombre: p.nombre,
      turno: p.turno,
      cursoId: p.cursos.id,
      cursoNombre: p.cursos.nombre,
      periodoId: p.cursos.periodoId,
      programaId: p.cursos.programaId,
      periodoNombre: p.cursos.periodos_academicos?.nombre ?? "",
      programaNombre: p.cursos.programas?.nombre ?? "",
    }));
  }

  static async prediccionesParalelo(paraleloId: string) {
    const paralelo = await this.prisma.paralelos.findUnique({
      where: { id: paraleloId },
      select: {
        cursoId: true,
        nombre: true,
        turno: true,
        cursos: {
          select: {
            nombre: true,
            modalidades: { select: { nombre: true } },
            programas: { select: { nombre: true } },
          },
        },
      },
    });
    if (!paralelo) return [];

    const matriculas = await this.prisma.matriculas.findMany({
      where: { paraleloId, estado: true },
      select: {
        estudianteId: true,
        tipoPago: true,
        estudiantes: { select: { id: true, nombre: true, apellido: true, ci: true } },
      },
    });
    const estudianteIds = matriculas.map((matricula) => matricula.estudianteId);
    if (estudianteIds.length === 0) return [];

    const alcancePrediccion = {
      estudianteId: { in: estudianteIds },
      cursoId: paralelo.cursoId,
    };
    const ultimaPrediccion = await this.prisma.predicciones_riesgo.findFirst({
      where: alcancePrediccion,
      orderBy: { creadoEn: "desc" },
      select: { versionModelo: true },
    });
    if (!ultimaPrediccion) return [];

    const predicciones = await this.prisma.predicciones_riesgo.findMany({
      where: { ...alcancePrediccion, versionModelo: ultimaPrediccion.versionModelo },
      orderBy: { riesgo01: "desc" },
      select: {
        id: true,
        estudianteId: true,
        cursoId: true,
        puntaje: true,
        riesgo01: true,
        alerta: true,
        versionModelo: true,
        umbral: true,
        contaminacion: true,
        razones: true,
        variables: true,
        creadoEn: true,
      },
    });
    if (predicciones.length === 0) return [];

    const [alertas, notificaciones] = await Promise.all([
      this.prisma.alertas_desercion.findMany({
        where: { paraleloId, estudianteId: { in: estudianteIds } },
        orderBy: { creadoEn: "desc" },
        take: 300,
      }),
      this.prisma.app_notificaciones.findMany({
        where: {
          estudianteId: { in: estudianteIds },
          eliminadoEn: null,
          datos: { path: ["tipo"], equals: "riesgo_academico" },
        },
        orderBy: { creadoEn: "desc" },
        take: 500,
      }),
    ]);

    const matriculaMap = new Map(matriculas.map((matricula) => [matricula.estudianteId, matricula]));
    const notificacionPorAlerta = new Map<string, (typeof notificaciones)[number]>();
    for (const notificacion of notificaciones) {
      const datos = notificacion.datos as Record<string, unknown> | null;
      if (typeof datos?.alertaId === "string" && !notificacionPorAlerta.has(datos.alertaId)) {
        notificacionPorAlerta.set(datos.alertaId, notificacion);
      }
    }

    return predicciones.map((prediccion) => {
      const matricula = matriculaMap.get(prediccion.estudianteId);
      const trazabilidad = alertas
        .filter((alerta) => alerta.estudianteId === prediccion.estudianteId)
        .map((alerta) => {
          const notificacion = notificacionPorAlerta.get(alerta.id);
          return {
            id: alerta.id,
            alertaId: alerta.id,
            notificacionId: notificacion?.id ?? null,
            canal: alerta.canal,
            mensaje: notificacion?.mensaje ?? alerta.mensaje,
            enviadoEn: alerta.enviadoEn,
            leidoEn: notificacion?.leidoEn ?? null,
            creadoEn: notificacion?.creadoEn ?? alerta.creadoEn,
            versionModelo: alerta.versionModelo,
          };
        });
      const ultimaNotificacion = trazabilidad[0] ?? null;

      return {
        id: prediccion.id,
        estudianteId: prediccion.estudianteId,
        nombreEstudiante: matricula
          ? [matricula.estudiantes.apellido, matricula.estudiantes.nombre].filter(Boolean).join(" ")
          : "",
        matricula: matricula?.estudiantes.ci ?? null,
        curso: paralelo.cursos.nombre,
        programa: paralelo.cursos.programas.nombre,
        paralelo: paralelo.nombre,
        turno: paralelo.turno,
        modalidad: paralelo.cursos.modalidades.nombre,
        tipoPago: matricula?.tipoPago ?? null,
        puntaje: prediccion.puntaje,
        riesgo01: prediccion.riesgo01,
        alerta: prediccion.alerta,
        versionModelo: prediccion.versionModelo,
        umbral: prediccion.umbral,
        contaminacion: prediccion.contaminacion,
        razones: prediccion.razones,
        variables: prediccion.variables,
        creadoEn: prediccion.creadoEn,
        notificacion: ultimaNotificacion
          ? {
              canal: ultimaNotificacion.canal,
              pushEnviado: ultimaNotificacion.canal === "fcm" && Boolean(ultimaNotificacion.enviadoEn),
              enviadoEn: ultimaNotificacion.enviadoEn,
              leidoEn: ultimaNotificacion.leidoEn,
            }
          : null,
        trazabilidad,
      };
    });
  }

  static async actividadRecienteReal(limit: number) {
    const eventos = await this.prisma.eventos_auditoria.findMany({
      orderBy: { creadoEn: "desc" },
      take: limit,
      select: {
        id: true,
        metodo: true,
        accion: true,
        creadoEn: true,
        usuarios_eventos_auditoria_usuarioIdTousuarios: {
          select: { nombreUsuario: true },
        },
      },
    });

    return eventos.map((e: any) => ({
      id: e.id,
      metodo: e.metodo,
      accion: e.accion,
      nombreUsuario: e.usuarios_eventos_auditoria_usuarioIdTousuarios?.nombreUsuario || null,
      creadoEn: e.creadoEn,
    }));
  }
}
