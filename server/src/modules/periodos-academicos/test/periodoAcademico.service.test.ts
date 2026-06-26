import { PeriodoAcademicoService } from "@/modules/periodos-academicos/periodoAcademico.service";

jest.mock("@/config/db", () => ({
  db: {
    periodos_academicos: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateMany: jest.fn(),
    },
  },
}));

import { db } from "@/config/db";

describe("PeriodoAcademicoService", () => {
  const mockPeriodo = {
    id: "per-1",
    nombre: "GESTION 2026",
    fechaInicio: new Date("2026-01-01"),
    fechaFin: new Date("2026-12-31"),
    estado: true,
    esActual: false,
    creadoEn: new Date("2024-01-01"),
    actualizadoEn: new Date("2024-01-01"),
    creadoPorUser: null,
    actualizadoPorUser: null,
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("list", () => {
    it("should return paginated periodos", async () => {
      (db.periodos_academicos.count as jest.Mock).mockResolvedValue(1);
      (db.periodos_academicos.findMany as jest.Mock).mockResolvedValue([mockPeriodo]);

      const result = await PeriodoAcademicoService.list({ page: 1, limit: 10 });
      expect(result.periodos).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("getById", () => {
    it("should return periodo when found", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(mockPeriodo);

      const result = await PeriodoAcademicoService.getById("per-1");
      expect(result.nombre).toBe("GESTION 2026");
    });

    it("should throw when not found", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(PeriodoAcademicoService.getById("nonexistent")).rejects.toThrow(
        "Periodo no encontrado"
      );
    });
  });

  describe("create", () => {
    it("should create periodo", async () => {
      (db.periodos_academicos.findFirst as jest.Mock).mockResolvedValue(null);
      (db.periodos_academicos.create as jest.Mock).mockResolvedValue(mockPeriodo);

      const result = await PeriodoAcademicoService.create(
        {
          nombre: "GESTION 2026",
          fechaInicio: new Date("2026-01-01"),
          fechaFin: new Date("2026-12-31"),
        },
        "user-1"
      );
      expect(result.nombre).toBe("GESTION 2026");
    });

    it("should throw on duplicate nombre", async () => {
      (db.periodos_academicos.findFirst as jest.Mock).mockResolvedValue(mockPeriodo);

      await expect(
        PeriodoAcademicoService.create(
          {
            nombre: "GESTION 2026",
            fechaInicio: new Date("2026-01-01"),
            fechaFin: new Date("2026-12-31"),
          },
          "user-1"
        )
      ).rejects.toThrow("Ya existe un periodo con este nombre");
    });
  });

  describe("update", () => {
    it("should update existing periodo", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(mockPeriodo);
      (db.periodos_academicos.update as jest.Mock).mockResolvedValue({
        ...mockPeriodo,
        nombre: "NUEVO NOMBRE",
      });

      const result = await PeriodoAcademicoService.update("per-1", { nombre: "NUEVO NOMBRE" }, "user-1");
      expect(result.nombre).toBe("NUEVO NOMBRE");
    });
  });

  describe("delete", () => {
    it("should delete existing periodo", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(mockPeriodo);
      (db.periodos_academicos.delete as jest.Mock).mockResolvedValue(mockPeriodo);

      const result = await PeriodoAcademicoService.delete("per-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw when deleting non-existent", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(PeriodoAcademicoService.delete("nonexistent")).rejects.toThrow(
        "Periodo no encontrado"
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple periodos", async () => {
      (db.periodos_academicos.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await PeriodoAcademicoService.bulkDisable(["per-1", "per-2"]);
      expect(result.modified).toBe(2);
    });
  });

  describe("getActual", () => {
    it("should return actual periodo", async () => {
      (db.periodos_academicos.findFirst as jest.Mock).mockResolvedValue(mockPeriodo);

      const result = await PeriodoAcademicoService.getActual();
      expect(result?.nombre).toBe("GESTION 2026");
    });

    it("should return null when no actual periodo", async () => {
      (db.periodos_academicos.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await PeriodoAcademicoService.getActual();
      expect(result).toBeNull();
    });
  });

  describe("setActual", () => {
    it("should set periodo as actual", async () => {
      (db.periodos_academicos.findUnique as jest.Mock).mockResolvedValue(mockPeriodo);
      (db.periodos_academicos.updateMany as jest.Mock).mockResolvedValue({ count: 5 });
      (db.periodos_academicos.update as jest.Mock).mockResolvedValue({
        ...mockPeriodo,
        esActual: true,
      });

      const result = await PeriodoAcademicoService.setActual("per-1");
      expect(result.esActual).toBe(true);
    });
  });
});
