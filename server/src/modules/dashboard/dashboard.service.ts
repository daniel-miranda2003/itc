import { DashboardRepository } from "@/modules/dashboard/dashboard.repository";
import { notificarPrediccion as despacharNotificacion } from "@/modules/predicciones/prediccion.repository";
import { env } from "@/config/env";

export class DashboardService {
  static async kpi(periodoId?: string) {
    try {
      if (periodoId) {
        return await DashboardRepository.kpiReales(periodoId);
      }
    } catch {}
    return this.generarMockKpi();
  }

  static async asistenciaSemanal(periodoId?: string) {
    try {
      if (periodoId) {
        return await DashboardRepository.asistenciaSemanalReal(periodoId);
      }
    } catch {}
    return this.generarMockAsistenciaSemanal();
  }

  static async distribucionRiesgo(periodoId?: string) {
    try {
      if (periodoId) {
        return await DashboardRepository.distribucionRiesgoReal(periodoId);
      }
    } catch {}
    return this.generarMockDistribucionRiesgo();
  }

  static async rendimientoProgramas(periodoId?: string) {
    try {
      if (periodoId) {
        return await DashboardRepository.rendimientoProgramasReal(periodoId);
      }
    } catch {}
    return this.generarMockRendimientoProgramas();
  }

  static async matriculasHistorico() {
    try {
      return await DashboardRepository.matriculasHistoricoReal();
    } catch {}
    return this.generarMockMatriculasHistorico();
  }

  static async alertas(periodoId?: string, limit = 10) {
    try {
      if (periodoId) {
        return await DashboardRepository.alertasReales(periodoId, limit);
      }
    } catch {}
    return this.generarMockAlertas();
  }

  static async actividadReciente(limit = 20) {
    try {
      return await DashboardRepository.actividadRecienteReal(limit);
    } catch {}
    return this.generarMockActividadReciente();
  }

  static async metricasModelo() {
    try {
      const [repoData, featuresRes] = await Promise.all([
        DashboardRepository.metricasModelo(),
        fetch(`${env.IFOREST_URL}/features`).catch(() => null),
      ]);
      let features: string[] = [];
      if (featuresRes?.ok) {
        const featuresData = await featuresRes.json();
        features = featuresData?.features ?? [];
      }
      return { ...repoData, features };
    } catch {}
    return {
      modeloVersion: null,
      fechaUltimaPrediccion: null,
      sincronizadoEn: null,
      duracionInferencia: null,
      contaminacion: null,
      umbral: null,
      algoritmo: "Isolation Forest",
      nEstimators: 100,
      totalVariables: 14,
      totalPredicciones: 0,
      totalAlertas: 0,
      distribucionRiesgo: { sinRiesgo: 0, bajo: 0, medio: 0, alto: 0, critico: 0 },
      features: [],
    };
  }

  static async estadisticas(periodoId?: string) {
    try {
      if (periodoId) {
        return await DashboardRepository.estadisticasReales(periodoId);
      }
    } catch {}
    return this.generarMockEstadisticas();
  }

  static async programasPrediccion(periodoId: string) {
    try {
      return await DashboardRepository.programasPrediccion(periodoId);
    } catch {
      return [];
    }
  }

  static async cursosPrediccion(periodoId: string, programaId: string) {
    try {
      return await DashboardRepository.cursosPrediccion(periodoId, programaId);
    } catch {
      return [];
    }
  }

  static async paralelosPrediccion(cursoId?: string) {
    try {
      return await DashboardRepository.paralelosPrediccion(cursoId);
    } catch {
      return [];
    }
  }

  static async predecir(paraleloId?: string, contaminacion = 0.1, umbral = 0.5) {
    const body: any = { contaminacion, umbral };
    if (paraleloId) body.paraleloId = paraleloId;
    const response = await fetch(`${env.IFOREST_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`iForest error: ${response.status} ${err}`);
    }
    const data = await response.json();
    return data;
  }

  static async prediccionesParalelo(paraleloId: string) {
    try {
      return await DashboardRepository.prediccionesParalelo(paraleloId);
    } catch {
      return [];
    }
  }

  static async notificarPrediccion(prediccionId: string) {
    return despacharNotificacion(prediccionId);
  }

  static async predecirMasivo(periodoId: string, contaminacion = 0.1, umbral = 0.5) {
    // Get all active paralelos for the period
    const paralelos = await DashboardRepository.paralelosPrediccion();
    const paralelosDelPeriodo = paralelos.filter(
      (p: any) => p.periodoId === periodoId
    );

    if (paralelosDelPeriodo.length === 0) {
      return { totalParalelos: 0, totalPredicciones: 0, errores: 0 };
    }

    let totalPredicciones = 0;
    let errores = 0;

    for (const paralelo of paralelosDelPeriodo) {
      try {
        const result = await this.predecir(paralelo.id, contaminacion, umbral);
        totalPredicciones += result?.totalPredicciones ?? 0;
      } catch (err) {
        console.error(`[PredecirMasivo] Error en paralelo ${paralelo.id}:`, err);
        errores++;
      }
    }

    return {
      totalParalelos: paralelosDelPeriodo.length,
      totalPredicciones,
      errores,
    };
  }

  static generarMockData() {
    return {
      kpis: this.generarMockKpi(),
      asistenciaSemanal: this.generarMockAsistenciaSemanal(),
      distribucionRiesgo: this.generarMockDistribucionRiesgo(),
      rendimientoProgramas: this.generarMockRendimientoProgramas(),
      matriculasHistorico: this.generarMockMatriculasHistorico(),
      alertas: this.generarMockAlertas(),
      actividadReciente: this.generarMockActividadReciente(),
    };
  }

  private static generarMockKpi() {
    return {
      totalEstudiantes: 1842,
      tasaAsistencia: 87.3,
      promedioCalificaciones: 72.5,
      estudiantesEnRiesgo: 48,
      nuevasMatriculas: 156,
      paralelosActivos: 34,
      tasaAprobacion: 76.8,
      actividadesPendientes: 12,
      deltaEstudiantes: 24,
      deltaAsistencia: -1.2,
      deltaAprobacion: 3.5,
    };
  }

  private static generarMockAsistenciaSemanal() {
    return [
      { semana: "Sem 1", presente: 1420, tarde: 85, ausente: 210, licencia: 45 },
      { semana: "Sem 2", presente: 1380, tarde: 92, ausente: 230, licencia: 38 },
      { semana: "Sem 3", presente: 1450, tarde: 78, ausente: 195, licencia: 52 },
      { semana: "Sem 4", presente: 1400, tarde: 88, ausente: 215, licencia: 42 },
      { semana: "Sem 5", presente: 1350, tarde: 95, ausente: 245, licencia: 35 },
      { semana: "Sem 6", presente: 1425, tarde: 72, ausente: 200, licencia: 48 },
      { semana: "Sem 7", presente: 1390, tarde: 82, ausente: 225, licencia: 40 },
      { semana: "Sem 8", presente: 1440, tarde: 76, ausente: 190, licencia: 50 },
    ];
  }

  private static generarMockDistribucionRiesgo() {
    return { sinRiesgo: 1540, enRiesgo: 48, sinPrediccion: 254 };
  }

  private static generarMockRendimientoProgramas() {
    return [
      { programa: "ADM-EMP", promedio: 74.5, totalEstudiantes: 320 },
      { programa: "CONT-GEN", promedio: 71.2, totalEstudiantes: 280 },
      { programa: "SIS-INF", promedio: 78.9, totalEstudiantes: 350 },
      { programa: "DER-PEN", promedio: 68.4, totalEstudiantes: 190 },
      { programa: "MKT-DIG", promedio: 82.1, totalEstudiantes: 230 },
      { programa: "PSI-EDU", promedio: 65.7, totalEstudiantes: 160 },
    ];
  }

  private static generarMockMatriculasHistorico() {
    return [
      { periodo: "GESTIÓN I-2023", activas: 320, bajas: 18 },
      { periodo: "GESTIÓN II-2023", activas: 345, bajas: 22 },
      { periodo: "GESTIÓN I-2024", activas: 380, bajas: 15 },
      { periodo: "GESTIÓN II-2024", activas: 412, bajas: 28 },
      { periodo: "GESTIÓN I-2025", activas: 398, bajas: 20 },
      { periodo: "GESTIÓN II-2025", activas: 435, bajas: 25 },
      { periodo: "GESTIÓN I-2026", activas: 156, bajas: 5 },
    ];
  }

  private static generarMockAlertas() {
    return [
      { id: "1", estudianteId: "e1", nombreEstudiante: "MARIA GONZALES", paralelo: "PAR-A", curso: "ADM-EMP-1A", riesgo01: 0.85, creadoEn: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "2", estudianteId: "e2", nombreEstudiante: "CARLOS MAMANI", paralelo: "PAR-B", curso: "CONT-GEN-1A", riesgo01: 0.72, creadoEn: new Date(Date.now() - 86400000 * 3).toISOString() },
      { id: "3", estudianteId: "e3", nombreEstudiante: "ANA QUISPE", paralelo: "PAR-C", curso: "SIS-INF-2A", riesgo01: 0.65, creadoEn: new Date(Date.now() - 86400000 * 5).toISOString() },
      { id: "4", estudianteId: "e4", nombreEstudiante: "PEDRO RAMIREZ", paralelo: "PAR-A", curso: "ADM-EMP-1A", riesgo01: 0.58, creadoEn: new Date(Date.now() - 86400000 * 7).toISOString() },
      { id: "5", estudianteId: "e5", nombreEstudiante: "LUCIA FERNANDEZ", paralelo: "PAR-D", curso: "MKT-DIG-1A", riesgo01: 0.91, creadoEn: new Date(Date.now() - 86400000 * 1).toISOString() },
      { id: "6", estudianteId: "e6", nombreEstudiante: "JORGE CONDORI", paralelo: "PAR-B", curso: "CONT-GEN-2A", riesgo01: 0.45, creadoEn: new Date(Date.now() - 86400000 * 10).toISOString() },
      { id: "7", estudianteId: "e7", nombreEstudiante: "SOFIA VARGAS", paralelo: "PAR-C", curso: "SIS-INF-1A", riesgo01: 0.78, creadoEn: new Date(Date.now() - 86400000 * 4).toISOString() },
      { id: "8", estudianteId: "e8", nombreEstudiante: "DIEGO MORALES", paralelo: "PAR-A", curso: "ADM-EMP-2A", riesgo01: 0.35, creadoEn: new Date(Date.now() - 86400000 * 15).toISOString() },
      { id: "9", estudianteId: "e9", nombreEstudiante: "CARMEN TORREZ", paralelo: "PAR-D", curso: "DER-PEN-1A", riesgo01: 0.82, creadoEn: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "10", estudianteId: "e10", nombreEstudiante: "MIGUEL ANGEL", paralelo: "PAR-C", curso: "SIS-INF-2A", riesgo01: 0.55, creadoEn: new Date(Date.now() - 86400000 * 8).toISOString() },
    ];
  }

  private static generarMockEstadisticas() {
    return {
      totalPredicciones: 1842,
      distribucionRiesgo: { bajo: 1200, medio: 400, alto: 242 },
      causasPrincipales: [
        { feature: "asistencia_pct", contribucion: 0.42 },
        { feature: "promedio_notas", contribucion: 0.35 },
        { feature: "materias_perdidas", contribucion: 0.23 },
      ],
      actividadReciente: [
        { fecha: new Date(Date.now() - 3600000).toISOString(), tipo: "entrenamiento", descripcion: "Modelo v20260707_143000 ejecutado" },
        { fecha: new Date(Date.now() - 86400000).toISOString(), tipo: "prediccion", descripcion: "182 predicciones generadas" },
      ],
    };
  }

  private static generarMockActividadReciente() {
    const now = Date.now();
    return [
      { id: "r1", metodo: "POST", accion: "Calificación registrada", nombreUsuario: "Hector Hernandez", creadoEn: new Date(now - 300000).toISOString() },
      { id: "r2", metodo: "PUT", accion: "Matrícula actualizada", nombreUsuario: "Maria Garcia", creadoEn: new Date(now - 1800000).toISOString() },
      { id: "r3", metodo: "POST", accion: "Nueva matrícula creada", nombreUsuario: "Pedro Lopez", creadoEn: new Date(now - 3600000).toISOString() },
      { id: "r4", metodo: "DELETE", accion: "Estudiante eliminado", nombreUsuario: "Ana Martinez", creadoEn: new Date(now - 7200000).toISOString() },
      { id: "r5", metodo: "GET", accion: "Reporte de asistencias", nombreUsuario: "Carlos Sanchez", creadoEn: new Date(now - 10800000).toISOString() },
      { id: "r6", metodo: "PUT", accion: "Perfil docente actualizado", nombreUsuario: "Hector Hernandez", creadoEn: new Date(now - 14400000).toISOString() },
      { id: "r7", metodo: "POST", accion: "Actividad académica creada", nombreUsuario: "Lucia Fernandez", creadoEn: new Date(now - 18000000).toISOString() },
      { id: "r8", metodo: "GET", accion: "Consulta de horarios", nombreUsuario: "Jorge Condori", creadoEn: new Date(now - 21600000).toISOString() },
      { id: "r9", metodo: "PUT", accion: "Calificaciones publicadas", nombreUsuario: "Sofia Vargas", creadoEn: new Date(now - 25200000).toISOString() },
      { id: "r10", metodo: "POST", accion: "Asistencia registrada", nombreUsuario: "Diego Morales", creadoEn: new Date(now - 28800000).toISOString() },
      { id: "r11", metodo: "DELETE", accion: "Actividad deshabilitada", nombreUsuario: "Ana Martinez", creadoEn: new Date(now - 36000000).toISOString() },
      { id: "r12", metodo: "POST", accion: "Usuario creado", nombreUsuario: "Admin", creadoEn: new Date(now - 43200000).toISOString() },
    ];
  }
}
