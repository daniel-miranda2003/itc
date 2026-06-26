import {
  createDocenteDto,
  updateDocenteDto,
  bulkDisableDto,
} from "@/modules/docentes/docente.dto";

describe("Docente DTO Validation", () => {
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 18);

  describe("createDocenteDto", () => {
    const validData = {
      ci: "12345678",
      nombre: "JUAN",
      apellido: "PEREZ",
      correo: "juan@example.com",
      telefono: "71234567",
      genero: "MASCULINO" as const,
      fechaNacimiento: new Date("2000-01-01"),
    };

    it("should accept valid data", () => {
      const result = createDocenteDto.parse(validData);
      expect(result.nombre).toBe("JUAN");
    });

    it("should reject empty CI", () => {
      expect(() =>
        createDocenteDto.parse({ ...validData, ci: "" })
      ).toThrow();
    });

    it("should reject short nombre", () => {
      expect(() =>
        createDocenteDto.parse({ ...validData, nombre: "A" })
      ).toThrow();
    });

    it("should reject invalid email", () => {
      expect(() =>
        createDocenteDto.parse({ ...validData, correo: "invalid" })
      ).toThrow();
    });

    it("should reject non-numeric telefono", () => {
      expect(() =>
        createDocenteDto.parse({ ...validData, telefono: "abc" })
      ).toThrow();
    });

    it("should reject invalid genero", () => {
      expect(() =>
        createDocenteDto.parse({ ...validData, genero: "OTRO_VALOR" })
      ).toThrow();
    });

    it("should reject minor age (under 18)", () => {
      const recent = new Date();
      recent.setFullYear(recent.getFullYear() - 10);
      expect(() =>
        createDocenteDto.parse({ ...validData, fechaNacimiento: recent })
      ).toThrow();
    });

    it("should accept optional fields", () => {
      const result = createDocenteDto.parse({
        ...validData,
        segundoApellido: "GARCIA",
        lugarNacimiento: "LA PAZ",
        especialidad: "MATEMATICAS",
        gradoAcademico: "LICENCIATURA",
      });
      expect(result.especialidad).toBe("MATEMATICAS");
    });
  });

  describe("updateDocenteDto", () => {
    it("should accept partial update", () => {
      const result = updateDocenteDto.parse({ nombre: "NUEVO NOMBRE" });
      expect(result.nombre).toBe("NUEVO NOMBRE");
    });

    it("should accept estado field", () => {
      const result = updateDocenteDto.parse({ estado: false });
      expect(result.estado).toBe(false);
    });

    it("should accept empty object", () => {
      const result = updateDocenteDto.parse({});
      expect(result).toBeDefined();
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

    it("should reject non-UUID strings", () => {
      expect(() =>
        bulkDisableDto.parse({ ids: ["not-a-uuid"] })
      ).toThrow();
    });
  });
});
