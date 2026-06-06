import { db } from "../../config/db";
export class DashboardRepository {
    static prisma = db;
    static async kpiReales(periodoId) {
        const matriculas = await this.prisma.matriculas.findMany({
            where: {
                estado: true,
                paralelos: { cursos: { periodoId } },
            },
            select: { estudianteId: true },
        });
        const estudianteIds = [...new Set(matriculas.map((m) => m.estudianteId))];
        const [totalAsistencias, presentes, promedioCalif, enRiesgo, matriculasEsteMes, paralelosActivos, aprobadosCount, evaluadosCount, actividadesPendientes,] = await Promise.all([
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
    static async asistenciaSemanalReal(periodoId) {
        const registros = await this.prisma.asistencias.findMany({
            where: {
                paralelos: { cursos: { periodoId } },
            },
            select: {
                estadoAsistencia: true,
                fecha: true,
            },
        });
        const semanaMap = new Map();
        for (const r of registros) {
            const d = new Date(r.fecha);
            const inicioSemana = new Date(d);
            inicioSemana.setDate(d.getDate() - d.getDay() + 1);
            const key = `Sem ${Math.ceil((inicioSemana.getTime() - new Date(inicioSemana.getFullYear(), 0, 1).getTime()) / 604800000)}`;
            if (!semanaMap.has(key)) {
                semanaMap.set(key, { presente: 0, tarde: 0, ausente: 0, licencia: 0 });
            }
            const s = semanaMap.get(key);
            if (r.estadoAsistencia === "PRESENTE")
                s.presente++;
            else if (r.estadoAsistencia === "TARDE")
                s.tarde++;
            else if (r.estadoAsistencia === "AUSENTE")
                s.ausente++;
            else if (r.estadoAsistencia === "LICENCIA")
                s.licencia++;
        }
        return Array.from(semanaMap.entries()).map(([semana, datos]) => ({
            semana,
            ...datos,
        }));
    }
    static async distribucionRiesgoReal(periodoId) {
        const alertas = await this.prisma.alertas_desercion.findMany({
            where: { paralelos: { cursos: { periodoId } } },
            select: {
                alerta: true,
                riesgo01: true,
            },
        });
        const sinRiesgo = alertas.filter((a) => !a.alerta).length;
        const enRiesgo = alertas.filter((a) => a.alerta).length;
        const sinPrediccion = 0;
        return { sinRiesgo, enRiesgo, sinPrediccion };
    }
    static async rendimientoProgramasReal(periodoId) {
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
            const paraleloIds = p.cursos.flatMap((c) => c.paralelos.map((par) => par.id));
            if (paraleloIds.length === 0)
                continue;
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
        return periodos.map((p) => ({
            periodo: p.nombre,
            activas: p.cursos.reduce((sum, c) => sum + c.paralelos.reduce((s, par) => s + par._count.matriculas, 0), 0),
            bajas: 0,
        }));
    }
    static async alertasReales(periodoId, limit) {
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
        return alertas.map((a) => ({
            id: a.id,
            estudianteId: a.estudianteId,
            nombreEstudiante: `${a.estudiantes?.apellido || ""} ${a.estudiantes?.nombre || ""}`.trim(),
            paralelo: a.paralelos?.nombre || "",
            curso: a.paralelos?.cursos?.nombre || "",
            riesgo01: a.riesgo01,
            creadoEn: a.creadoEn,
        }));
    }
    static async actividadRecienteReal(limit) {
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
        return eventos.map((e) => ({
            id: e.id,
            metodo: e.metodo,
            accion: e.accion,
            nombreUsuario: e.usuarios_eventos_auditoria_usuarioIdTousuarios?.nombreUsuario || null,
            creadoEn: e.creadoEn,
        }));
    }
}
