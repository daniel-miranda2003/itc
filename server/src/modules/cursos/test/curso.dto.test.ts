import {
  createCursoDto,
  updateCursoDto,
  createParaleloDto,
  updateParaleloDto,
  createPoliticaDto,
  createHorarioDto,
} from "@/modules/cursos/curso.dto";

describe("Curso DTO Validation", () => {
  const validHorario = {
    aulaId: "550e8400-e29b-41d4-a716-446655440000",
    diaSemana: "LUNES" as const,
    horaInicio: "08:00",
    horaFin: "10:00",
  };

  const validParalelo = {
    codigo: "A",
    nombre: "PARALELO A",
    turno: "MANANA",
    docenteId: "550e8400-e29b-41d4-a716-446655440002",
    horarios: [validHorario],
  };

  const validCursoData = {
    nombre: "CURSO DE MATEMATICAS",
    costo: 500,
    fechaInicio: new Date("2026-01-01"),
    fechaFin: new Date("2026-06-30"),
    modalidadId: "550e8400-e29b-41d4-a716-446655440003",
    programaId: "550e8400-e29b-41d4-a716-446655440004",
    periodoId: "550e8400-e29b-41d4-a716-446655440005",
    paralelos: [validParalelo],
    politicaCalificacion: {
      puntajeMinAprobacion: 51,
      asistenciaMinPct: 80,
    },
  };

  describe("createCursoDto", () => {
    it("should accept valid data", () => {
      const result = createCursoDto.parse(validCursoData);
      expect(result.nombre).toBe("CURSO DE MATEMATICAS");
    });

    it("should reject short nombre", () => {
      expect(() =>
        createCursoDto.parse({ ...validCursoData, nombre: "A" }),
      ).toThrow();
    });

    it("should reject negative costo", () => {
      expect(() =>
        createCursoDto.parse({ ...validCursoData, costo: -100 }),
      ).toThrow();
    });

    it("should reject fechaFin before fechaInicio", () => {
      expect(() =>
        createCursoDto.parse({
          ...validCursoData,
          fechaInicio: new Date("2026-06-30"),
          fechaFin: new Date("2026-01-01"),
        }),
      ).toThrow();
    });

    it("should reject course less than 1 month", () => {
      expect(() =>
        createCursoDto.parse({
          ...validCursoData,
          fechaInicio: new Date("2026-01-01"),
          fechaFin: new Date("2026-01-15"),
        }),
      ).toThrow();
    });

    it("should reject empty paralelos", () => {
      expect(() =>
        createCursoDto.parse({ ...validCursoData, paralelos: [] }),
      ).toThrow();
    });

    it("should reject duplicate paralelo codigos", () => {
      const paraleloA = { ...validParalelo, codigo: "A" };
      const paraleloB = { ...validParalelo, codigo: "A", nombre: "PARALELO B" };
      expect(() =>
        createCursoDto.parse({
          ...validCursoData,
          paralelos: [paraleloA, paraleloB],
        }),
      ).toThrow();
    });

    it("should accept paralelos without horarios", () => {
      const result = createCursoDto.parse({
        ...validCursoData,
        paralelos: [{ ...validParalelo, horarios: undefined }],
      });
      expect(result.paralelos).toHaveLength(1);
    });
  });

  describe("updateCursoDto", () => {
    it("should accept partial update", () => {
      const result = updateCursoDto.parse({ nombre: "NUEVO NOMBRE" });
      expect(result.nombre).toBe("NUEVO NOMBRE");
    });

    it("should reject negative costo", () => {
      expect(() => updateCursoDto.parse({ costo: -50 })).toThrow();
    });

    it("should validate dates when both provided", () => {
      expect(() =>
        updateCursoDto.parse({
          fechaInicio: new Date("2026-12-31"),
          fechaFin: new Date("2026-01-01"),
        }),
      ).toThrow();
    });

    it("should accept empty object", () => {
      const result = updateCursoDto.parse({});
      expect(result).toBeDefined();
    });
  });

  describe("createHorarioDto", () => {
    it("should reject horaFin before horaInicio", () => {
      expect(() =>
        createHorarioDto.parse({ ...validHorario, horaFin: "07:00" }),
      ).toThrow();
    });
  });

  describe("createPoliticaDto", () => {
    it("should reject puntajeMin over 100", () => {
      expect(() =>
        createPoliticaDto.parse({
          puntajeMinAprobacion: 150,
          asistenciaMinPct: 80,
        }),
      ).toThrow();
    });

    it("should reject negative asistenciaMinPct", () => {
      expect(() =>
        createPoliticaDto.parse({
          puntajeMinAprobacion: 51,
          asistenciaMinPct: -10,
        }),
      ).toThrow();
    });
  });
});
