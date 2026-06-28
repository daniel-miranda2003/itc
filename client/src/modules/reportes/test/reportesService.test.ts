import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { reportesService } from "@/modules/reportes/services/reportes.service";

describe("reportesService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getPeriodos", () => {
    it("should call GET /reportes/periodos and unwrap data", async () => {
      const mockResp = { data: { success: true, data: [{ id: "p1", nombre: "GESTIÓN I-2026" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getPeriodos();
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/periodos");
      expect(result).toEqual(mockResp.data.data);
    });
  });

  describe("getCursos", () => {
    it("should call GET /reportes/cursos with periodoId", async () => {
      const mockResp = { data: { success: true, data: [{ id: "c1", nombre: "Curso 1" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getCursos("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/cursos", {
        params: { periodoId: "periodo-1" },
      });
      expect(result).toEqual(mockResp.data.data);
    });
  });

  describe("getParalelosByCurso", () => {
    it("should call GET /reportes/paralelos-curso with cursoId", async () => {
      const mockResp = { data: { success: true, data: [{ id: "par-1", nombre: "Paralelo A" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getParalelosByCurso("curso-1");
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/paralelos-curso", {
        params: { cursoId: "curso-1" },
      });
      expect(result).toEqual(mockResp.data.data);
    });
  });

  describe("getParalelosByPeriodo", () => {
    it("should call GET /reportes/paralelos-periodo with periodoId", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await reportesService.getParalelosByPeriodo("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/paralelos-periodo", {
        params: { periodoId: "periodo-1" },
      });
    });
  });

  describe("getMatriculados", () => {
    it("should call GET /reportes/matriculados with filters and return data + meta", async () => {
      const mockResp = {
        data: {
          success: true,
          data: [{ numero: 1, ci: "123", nombres: "Ana" }],
          meta: { total: 1, periodoNombre: "GESTIÓN I-2026", generadoEn: "", generadoPor: "Sistema" },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getMatriculados({ periodoId: "periodo-1" });
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/matriculados", {
        params: { periodoId: "periodo-1" },
      });
      expect(result.data).toEqual(mockResp.data.data);
      expect(result.meta).toEqual(mockResp.data.meta);
    });
  });

  describe("getAsistenciaConsolidada", () => {
    it("should call GET /reportes/asistencia-consolidada", async () => {
      const mockResp = {
        data: {
          success: true,
          data: [{ numero: 1, ci: "123", nombres: "Ana", pctAsistencia: 90, estado: "Aprueba" }],
          meta: { total: 1, periodoNombre: "", generadoEn: "", generadoPor: "Sistema" },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getAsistenciaConsolidada({ periodoId: "per-1", paraleloId: "par-1" });
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/asistencia-consolidada", {
        params: { periodoId: "per-1", paraleloId: "par-1" },
      });
      expect(result.data).toHaveLength(1);
    });
  });

  describe("getCalificacionesFinales", () => {
    it("should call GET /reportes/calificaciones-finales", async () => {
      const mockResp = {
        data: {
          success: true,
          data: [{ numero: 1, ci: "123", nombres: "Ana", promedioPonderado: 85, estado: "Aprobado", notaMinAprobacion: 51 }],
          columnasActividades: [{ id: "act-1", titulo: "Examen", pesoPct: 30 }],
          meta: { total: 1, periodoNombre: "", generadoEn: "", generadoPor: "Sistema", notaMinAprobacion: 51 },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getCalificacionesFinales({ periodoId: "per-1", paraleloId: "par-1" });
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/calificaciones-finales", {
        params: { periodoId: "per-1", paraleloId: "par-1" },
      });
      expect(result.columnasActividades).toHaveLength(1);
    });
  });

  describe("getDocentesPorPeriodo", () => {
    it("should call GET /reportes/docentes-periodo", async () => {
      const mockResp = {
        data: {
          success: true,
          data: [{ numero: 1, ci: "654321", nombres: "Juan" }],
          meta: { total: 1, periodoNombre: "", generadoEn: "", generadoPor: "Sistema" },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getDocentesPorPeriodo({ periodoId: "periodo-1" });
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/docentes-periodo", {
        params: { periodoId: "periodo-1" },
      });
      expect(result.data).toHaveLength(1);
    });
  });

  describe("getResumenEjecutivo", () => {
    it("should call GET /reportes/resumen-ejecutivo", async () => {
      const mockResp = {
        data: {
          success: true,
          data: { kpis: { totalMatriculados: 500 } },
          meta: { total: 500, periodoNombre: "GESTIÓN I-2026", generadoEn: "", generadoPor: "Sistema" },
        },
      };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await reportesService.getResumenEjecutivo({ periodoId: "periodo-1" });
      expect(apiClient.get).toHaveBeenCalledWith("/reportes/resumen-ejecutivo", {
        params: { periodoId: "periodo-1" },
      });
      expect(result.data.kpis.totalMatriculados).toBe(500);
    });
  });
});
