import { DashboardService } from "@/modules/dashboard/dashboard.service";

jest.mock("@/modules/dashboard/dashboard.repository", () => ({
  DashboardRepository: {
    kpiReales: jest.fn(),
    asistenciaSemanalReal: jest.fn(),
    distribucionRiesgoReal: jest.fn(),
    rendimientoProgramasReal: jest.fn(),
    matriculasHistoricoReal: jest.fn(),
    alertasReales: jest.fn(),
    actividadRecienteReal: jest.fn(),
  },
}));

import { DashboardRepository } from "@/modules/dashboard/dashboard.repository";

describe("DashboardService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("kpi", () => {
    it("should return mock kpi when no periodoId", async () => {
      const result = await DashboardService.kpi();
      expect(result).toHaveProperty("totalEstudiantes", 1842);
      expect(result).toHaveProperty("tasaAsistencia", 87.3);
      expect(DashboardRepository.kpiReales).not.toHaveBeenCalled();
    });

    it("should return real kpi when periodoId is provided", async () => {
      const mockKpi = { totalEstudiantes: 100, tasaAsistencia: 90, promedioCalificaciones: 80, estudiantesEnRiesgo: 5, nuevasMatriculas: 20, paralelosActivos: 10, tasaAprobacion: 85, actividadesPendientes: 2, deltaEstudiantes: 5, deltaAsistencia: 1, deltaAprobacion: 2 };
      (DashboardRepository.kpiReales as jest.Mock).mockResolvedValue(mockKpi);

      const result = await DashboardService.kpi("periodo-1");
      expect(result).toEqual(mockKpi);
      expect(DashboardRepository.kpiReales).toHaveBeenCalledWith("periodo-1");
    });

    it("should fallback to mock on repository error", async () => {
      (DashboardRepository.kpiReales as jest.Mock).mockRejectedValue(new Error("DB error"));
      const result = await DashboardService.kpi("periodo-1");
      expect(result).toHaveProperty("totalEstudiantes", 1842);
    });
  });

  describe("asistenciaSemanal", () => {
    it("should return mock data when no periodoId", async () => {
      const result = await DashboardService.asistenciaSemanal();
      expect(result).toHaveLength(8);
      expect(result[0]).toHaveProperty("semana");
    });

    it("should return real data when periodoId is provided", async () => {
      const mockData = [{ semana: "Sem 1", presente: 100, tarde: 5, ausente: 10, licencia: 2 }];
      (DashboardRepository.asistenciaSemanalReal as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.asistenciaSemanal("periodo-1");
      expect(result).toEqual(mockData);
    });
  });

  describe("distribucionRiesgo", () => {
    it("should return mock data when no periodoId", async () => {
      const result = await DashboardService.distribucionRiesgo();
      expect(result).toHaveProperty("sinRiesgo", 1540);
      expect(result).toHaveProperty("enRiesgo", 48);
    });

    it("should return real data when periodoId is provided", async () => {
      const mockData = { sinRiesgo: 200, enRiesgo: 10, sinPrediccion: 50 };
      (DashboardRepository.distribucionRiesgoReal as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.distribucionRiesgo("periodo-1");
      expect(result).toEqual(mockData);
    });
  });

  describe("rendimientoProgramas", () => {
    it("should return mock data when no periodoId", async () => {
      const result = await DashboardService.rendimientoProgramas();
      expect(result).toHaveLength(6);
      expect(result[0]).toHaveProperty("programa");
    });

    it("should return real data when periodoId is provided", async () => {
      const mockData = [{ programa: "TEST", promedio: 75, totalEstudiantes: 50 }];
      (DashboardRepository.rendimientoProgramasReal as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.rendimientoProgramas("periodo-1");
      expect(result).toEqual(mockData);
    });
  });

  describe("matriculasHistorico", () => {
    it("should return mock data when repository fails", async () => {
      (DashboardRepository.matriculasHistoricoReal as jest.Mock).mockRejectedValue(new Error("error"));
      const result = await DashboardService.matriculasHistorico();
      expect(result).toHaveLength(7);
      expect(result[0]).toHaveProperty("periodo");
    });

    it("should return real data from repository", async () => {
      const mockData = [{ periodo: "GESTIÓN I-2024", activas: 100, bajas: 5 }];
      (DashboardRepository.matriculasHistoricoReal as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.matriculasHistorico();
      expect(result).toEqual(mockData);
    });
  });

  describe("alertas", () => {
    it("should return mock data when no periodoId", async () => {
      const result = await DashboardService.alertas();
      expect(result).toHaveLength(10);
      expect(result[0]).toHaveProperty("nombreEstudiante");
    });

    it("should return real data with periodoId", async () => {
      const mockData = [{ id: "1", estudianteId: "e1", nombreEstudiante: "TEST", paralelo: "P1", curso: "C1", riesgo01: 0.8, creadoEn: new Date().toISOString() }];
      (DashboardRepository.alertasReales as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.alertas("periodo-1", 5);
      expect(result).toEqual(mockData);
      expect(DashboardRepository.alertasReales).toHaveBeenCalledWith("periodo-1", 5);
    });
  });

  describe("actividadReciente", () => {
    it("should return mock data when repository fails", async () => {
      (DashboardRepository.actividadRecienteReal as jest.Mock).mockRejectedValue(new Error("error"));
      const result = await DashboardService.actividadReciente();
      expect(result).toHaveLength(12);
      expect(result[0]).toHaveProperty("accion");
    });

    it("should return real data", async () => {
      const mockData = [{ id: "r1", metodo: "GET", accion: "Test", nombreUsuario: "User", creadoEn: new Date().toISOString() }];
      (DashboardRepository.actividadRecienteReal as jest.Mock).mockResolvedValue(mockData);

      const result = await DashboardService.actividadReciente(5);
      expect(result).toEqual(mockData);
      expect(DashboardRepository.actividadRecienteReal).toHaveBeenCalledWith(5);
    });
  });

  describe("generarMockData", () => {
    it("should return all mock data combined", () => {
      const result = DashboardService.generarMockData();
      expect(result).toHaveProperty("kpis");
      expect(result).toHaveProperty("asistenciaSemanal");
      expect(result).toHaveProperty("distribucionRiesgo");
      expect(result).toHaveProperty("rendimientoProgramas");
      expect(result).toHaveProperty("matriculasHistorico");
      expect(result).toHaveProperty("alertas");
      expect(result).toHaveProperty("actividadReciente");
    });
  });
});
