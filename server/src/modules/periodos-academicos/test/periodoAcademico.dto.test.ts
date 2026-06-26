import {
  createPeriodoAcademicoDto,
  updatePeriodoAcademicoDto,
  bulkDisableDto,
} from "@/modules/periodos-academicos/periodoAcademico.dto";

describe("PeriodoAcademico DTO Validation", () => {
  describe("createPeriodoAcademicoDto", () => {
    const validData = {
      nombre: "GESTION 2026",
      fechaInicio: new Date("2026-01-01"),
      fechaFin: new Date("2026-12-31"),
    };

    it("should accept valid data", () => {
      const result = createPeriodoAcademicoDto.parse(validData);
      expect(result.nombre).toBe("GESTION 2026");
    });

    it("should reject empty nombre", () => {
      expect(() =>
        createPeriodoAcademicoDto.parse({ ...validData, nombre: "" })
      ).toThrow();
    });

    it("should reject nombre exceeding 80 chars", () => {
      expect(() =>
        createPeriodoAcademicoDto.parse({
          ...validData,
          nombre: "A".repeat(81),
        })
      ).toThrow();
    });

    it("should reject fechaFin before fechaInicio", () => {
      expect(() =>
        createPeriodoAcademicoDto.parse({
          ...validData,
          fechaInicio: new Date("2026-12-31"),
          fechaFin: new Date("2026-01-01"),
        })
      ).toThrow();
    });
  });

  describe("updatePeriodoAcademicoDto", () => {
    it("should accept partial update", () => {
      const result = updatePeriodoAcademicoDto.parse({ nombre: "NUEVO NOMBRE" });
      expect(result.nombre).toBe("NUEVO NOMBRE");
    });

    it("should accept estado field", () => {
      const result = updatePeriodoAcademicoDto.parse({ estado: false });
      expect(result.estado).toBe(false);
    });

    it("should validate fechaFin > fechaInicio when both provided", () => {
      expect(() =>
        updatePeriodoAcademicoDto.parse({
          fechaInicio: new Date("2026-12-31"),
          fechaFin: new Date("2026-01-01"),
        })
      ).toThrow();
    });

    it("should accept single date without validation", () => {
      const result = updatePeriodoAcademicoDto.parse({
        fechaInicio: new Date("2026-06-01"),
      });
      expect(result.fechaInicio).toBeDefined();
    });
  });

  describe("bulkDisableDto", () => {
    it("should accept valid UUIDs", () => {
      const result = bulkDisableDto.parse({
        ids: ["550e8400-e29b-41d4-a716-446655440000"],
      });
      expect(result.ids).toHaveLength(1);
    });

    it("should reject empty ids array", () => {
      expect(() => bulkDisableDto.parse({ ids: [] })).toThrow();
    });

    it("should reject non-UUID", () => {
      expect(() =>
        bulkDisableDto.parse({ ids: ["invalid"] })
      ).toThrow();
    });
  });
});
