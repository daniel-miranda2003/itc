import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { dashboardService } from "@/features/dashboard/services/dashboardService";

describe("dashboardService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listarPeriodos", () => {
    it("should call GET /periodos-academicos with estado param", async () => {
      const mockResp = { data: { success: true, data: [{ id: "p1", nombre: "GESTIÓN I-2026" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.listarPeriodos();
      expect(apiClient.get).toHaveBeenCalledWith("/periodos-academicos", {
        params: { estado: true },
      });
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("kpis", () => {
    it("should call GET /dashboard/kpis", async () => {
      const mockResp = { data: { success: true, data: { totalEstudiantes: 100 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.kpis("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/kpis", {
        params: { periodoId: "periodo-1" },
      });
      expect(result).toEqual(mockResp.data);
    });

    it("should work without periodoId", async () => {
      const mockResp = { data: { success: true, data: { totalEstudiantes: 100 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await dashboardService.kpis();
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/kpis", {
        params: { periodoId: undefined },
      });
    });
  });

  describe("asistenciaSemanal", () => {
    it("should call GET /dashboard/asistencia-semanal", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.asistenciaSemanal("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/asistencia-semanal", {
        params: { periodoId: "periodo-1" },
      });
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("distribucionRiesgo", () => {
    it("should call GET /dashboard/distribucion-riesgo", async () => {
      const mockResp = { data: { success: true, data: { sinRiesgo: 100, enRiesgo: 5, sinPrediccion: 10 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.distribucionRiesgo("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/distribucion-riesgo", {
        params: { periodoId: "periodo-1" },
      });
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("rendimientoProgramas", () => {
    it("should call GET /dashboard/rendimiento-programas", async () => {
      const mockResp = { data: { success: true, data: [{ programa: "TEST", promedio: 75, totalEstudiantes: 30 }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.rendimientoProgramas("periodo-1");
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/rendimiento-programas", {
        params: { periodoId: "periodo-1" },
      });
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("matriculasHistorico", () => {
    it("should call GET /dashboard/matriculas-historico", async () => {
      const mockResp = { data: { success: true, data: [{ periodo: "GESTIÓN I-2026", activas: 100, bajas: 5 }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await dashboardService.matriculasHistorico();
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/matriculas-historico");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("alertas", () => {
    it("should call GET /dashboard/alertas with periodoId and limit", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await dashboardService.alertas("periodo-1", 5);
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/alertas", {
        params: { periodoId: "periodo-1", limit: 5 },
      });
    });
  });

  describe("actividadReciente", () => {
    it("should call GET /dashboard/actividad-reciente with limit", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await dashboardService.actividadReciente(10);
      expect(apiClient.get).toHaveBeenCalledWith("/dashboard/actividad-reciente", {
        params: { limit: 10 },
      });
    });
  });
});
