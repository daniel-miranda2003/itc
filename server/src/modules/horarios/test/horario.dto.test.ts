import {
  horarioBodyDto,
  disponibilidadQueryDto,
} from "@/modules/horarios/horario.dto";

describe("Horario DTO Validation", () => {
  describe("horarioBodyDto", () => {
    const validData = {
      aulaId: "550e8400-e29b-41d4-a716-446655440000",
      diaSemana: "LUNES" as const,
      horaInicio: "08:00",
      horaFin: "10:00",
    };

    it("should accept valid data", () => {
      const result = horarioBodyDto.parse(validData);
      expect(result.horaInicio).toBe("08:00");
    });

    it("should reject invalid aulaId", () => {
      expect(() =>
        horarioBodyDto.parse({ ...validData, aulaId: "not-uuid" })
      ).toThrow();
    });

    it("should reject invalid diaSemana", () => {
      expect(() =>
        horarioBodyDto.parse({ ...validData, diaSemana: "INVALID" })
      ).toThrow();
    });

    it("should reject invalid horaInicio format", () => {
      expect(() =>
        horarioBodyDto.parse({ ...validData, horaInicio: "25:00" })
      ).toThrow();
    });

    it("should reject horaFin before horaInicio", () => {
      expect(() =>
        horarioBodyDto.parse({ ...validData, horaFin: "07:00" })
      ).toThrow();
    });

    it("should accept edge times", () => {
      const result = horarioBodyDto.parse({
        ...validData,
        horaInicio: "00:00",
        horaFin: "23:59",
      });
      expect(result.horaInicio).toBe("00:00");
    });
  });

  describe("disponibilidadQueryDto", () => {
    const validQuery = {
      diaSemana: "LUNES",
      horaInicio: "08:00",
      horaFin: "10:00",
    };

    it("should accept valid query params", () => {
      const result = disponibilidadQueryDto.parse(validQuery);
      expect(result.diaSemana).toBe("LUNES");
    });

    it("should accept optional horarioId and cursoId", () => {
      const result = disponibilidadQueryDto.parse({
        ...validQuery,
        horarioId: "550e8400-e29b-41d4-a716-446655440000",
        cursoId: "550e8400-e29b-41d4-a716-446655440001",
      });
      expect(result.horarioId).toBeDefined();
    });

    it("should reject horaFin before horaInicio", () => {
      expect(() =>
        disponibilidadQueryDto.parse({ ...validQuery, horaFin: "07:00" })
      ).toThrow();
    });
  });
});
