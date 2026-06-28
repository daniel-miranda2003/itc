import { ReporteService } from "@/modules/reportes/reporte.service";

jest.mock("@/modules/reportes/reporte.repository", () => ({
  ReporteRepository: {
    findPeriodos: jest.fn(),
    findCursosByPeriodo: jest.fn(),
    findParalelosByCurso: jest.fn(),
    findParalelosByPeriodo: jest.fn(),
    findMatriculados: jest.fn(),
    findAprobacionPorParalelos: jest.fn(),
    findAsistenciaConsolidada: jest.fn(),
    findCalificacionesFinales: jest.fn(),
    findDocentesPorPeriodo: jest.fn(),
    findResumenEjecutivo: jest.fn(),
  },
}));

import { ReporteRepository } from "@/modules/reportes/reporte.repository";

describe("ReporteService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("obtenerPeriodos", () => {
    it("should return formatted periodos", async () => {
      (ReporteRepository.findPeriodos as jest.Mock).mockResolvedValue([
        { id: "p1", nombre: "GESTIÓN I-2026", fechaInicio: new Date("2026-01-01"), fechaFin: new Date("2026-06-30") },
      ]);

      const result = await ReporteService.obtenerPeriodos();
      expect(result).toHaveLength(1);
      expect(result[0].nombre).toBe("GESTIÓN I-2026");
      expect(result[0].fechaInicio).toBeTruthy();
    });
  });

  describe("obtenerCursosByPeriodo", () => {
    it("should return cursos for periodo", async () => {
      (ReporteRepository.findCursosByPeriodo as jest.Mock).mockResolvedValue([
        { id: "c1", nombre: "Curso 1" },
      ]);

      const result = await ReporteService.obtenerCursosByPeriodo("periodo-1");
      expect(result).toHaveLength(1);
      expect(ReporteRepository.findCursosByPeriodo).toHaveBeenCalledWith("periodo-1");
    });
  });

  describe("obtenerMatriculados", () => {
    it("should return matriculados with approval data", async () => {
      (ReporteRepository.findMatriculados as jest.Mock).mockResolvedValue([
        {
          id: "mat-1",
          estudianteId: "e1",
          paraleloId: "par-1",
          fechaMatricula: new Date("2026-02-01"),
          tipoPago: "MENSUAL",
          estado: true,
          estudiantes: { ci: "123456", apellido: "Garcia", segundoApellido: "", nombre: "Ana", genero: "F" },
          paralelos: {
            nombre: "Paralelo A",
            turno: "MAÑANA",
            cursos: { nombre: "Curso 1", periodos_academicos: { nombre: "GESTIÓN I-2026" } },
            docentes: { apellido: "Perez", nombre: "Juan" },
          },
        },
      ]);
      (ReporteRepository.findAprobacionPorParalelos as jest.Mock).mockResolvedValue({
        "par-1": {
          "e1": { aprobado: true, notaFinal: 85, pctAsistencia: 90, notaMin: 51, asistenciaMin: 70, apruebaNota: true, apruebaAsistencia: true },
        },
      });

      const result = await ReporteService.obtenerMatriculados({ periodoId: "periodo-1" });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].ci).toBe("123456");
      expect(result.data[0].aprobado).toBe(true);
      expect(result.meta.total).toBe(1);
    });
  });

  describe("obtenerAsistenciaConsolidada", () => {
    it("should return consolidated attendance", async () => {
      (ReporteRepository.findAsistenciaConsolidada as jest.Mock).mockResolvedValue([
        {
          estudiante: { ci: "123456", apellido: "Garcia", segundoApellido: "", nombre: "Ana" },
          totalClases: 20,
          presentes: 18,
          ausentes: 1,
          tardanzas: 1,
          licencias: 0,
          pctAsistencia: 90,
        },
      ]);

      const result = await ReporteService.obtenerAsistenciaConsolidada({ paraleloId: "par-1" });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].pctAsistencia).toBe(90);
      expect(result.data[0].estado).toBe("Aprueba");
    });
  });

  describe("obtenerCalificacionesFinales", () => {
    it("should return final grades", async () => {
      (ReporteRepository.findCalificacionesFinales as jest.Mock).mockResolvedValue({
        actividades: [{ id: "act-1", titulo: "Examen", pesoPct: 30 }],
        filas: [
          {
            estudiante: { ci: "123456", apellido: "Garcia", segundoApellido: "", nombre: "Ana" },
            notasPorActividad: { "act-1": 85 },
            promedioPonderado: 85,
            aprobado: true,
          },
        ],
        notaMinAprobacion: 51,
      });

      const result = await ReporteService.obtenerCalificacionesFinales({ paraleloId: "par-1" });
      expect(result.data).toHaveLength(1);
      expect(result.columnasActividades).toHaveLength(1);
      expect(result.data[0].estado).toBe("Aprobado");
    });
  });

  describe("obtenerDocentesPorPeriodo", () => {
    it("should return teachers by period", async () => {
      (ReporteRepository.findDocentesPorPeriodo as jest.Mock).mockResolvedValue([
        {
          docente: { ci: "654321", apellido: "Perez", segundoApellido: "", nombre: "Juan", genero: "M", especialidad: "Matemáticas", gradoAcademico: "Lic.", telefono: "789456", correo: "juan@test.com" },
          cursos: ["Curso 1"],
          paralelos: ["Paralelo A"],
          totalEstudiantes: 30,
        },
      ]);

      const result = await ReporteService.obtenerDocentesPorPeriodo({ periodoId: "periodo-1" });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].nombres).toBe("Juan");
    });
  });

  describe("obtenerResumenEjecutivo", () => {
    it("should return executive summary", async () => {
      (ReporteRepository.findResumenEjecutivo as jest.Mock).mockResolvedValue({
        periodo: { nombre: "GESTIÓN I-2026" },
        kpis: { totalMatriculados: 500, totalDocentes: 20, totalParalelos: 15, promedioAsistencia: 85, promedioCalificaciones: 72, tasaAprobacion: 78, estudiantesEnRiesgo: 25 },
        distribucionGenero: { masculino: 250, femenino: 250 },
        matriculasPorPrograma: [],
        asistenciasPorParalelo: [],
        rendimientoPorCurso: [],
      });

      const result = await ReporteService.obtenerResumenEjecutivo({ periodoId: "periodo-1" });
      expect(result.data.kpis.totalMatriculados).toBe(500);
      expect(result.meta.total).toBe(500);
    });
  });
});
