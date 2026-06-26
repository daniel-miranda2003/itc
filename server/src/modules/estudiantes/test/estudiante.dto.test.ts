import {
  createEstudianteDto,
  updateEstudianteDto,
  createContactoEstudianteDto,
  updateContactoEstudianteDto,
} from "@/modules/estudiantes/estudiante.dto";

describe("Estudiante DTO Validation", () => {
  describe("createEstudianteDto", () => {
    const validData = {
      apellido: "PEREZ",
      segundoApellido: "GARCIA",
      nombre: "JUAN",
      ci: "12345678",
      correo: "juan@example.com",
      telefono: "71234567",
      genero: "MASCULINO" as const,
      fechaNacimiento: new Date("2000-01-01"),
    };

    it("should accept valid data", () => {
      const result = createEstudianteDto.parse(validData);
      expect(result.nombre).toBe("JUAN");
      expect(result.correo).toBe("juan@example.com");
    });

    it("should reject CI with non-numeric characters", () => {
      expect(() =>
        createEstudianteDto.parse({ ...validData, ci: "abc" })
      ).toThrow();
    });

    it("should reject CI too short", () => {
      expect(() =>
        createEstudianteDto.parse({ ...validData, ci: "12" })
      ).toThrow();
    });

    it("should reject invalid email", () => {
      expect(() =>
        createEstudianteDto.parse({ ...validData, correo: "invalid" })
      ).toThrow();
    });

    it("should reject invalid telefono format", () => {
      expect(() =>
        createEstudianteDto.parse({ ...validData, telefono: "abc" })
      ).toThrow();
    });

    it("should reject invalid genero", () => {
      expect(() =>
        createEstudianteDto.parse({ ...validData, genero: "OTRO_VALOR" })
      ).toThrow();
    });

    it("should reject future fechaNacimiento", () => {
      expect(() =>
        createEstudianteDto.parse({
          ...validData,
          fechaNacimiento: new Date("2099-01-01"),
        })
      ).toThrow();
    });

    it("should accept optional lugarNacimiento", () => {
      const result = createEstudianteDto.parse({
        ...validData,
        lugarNacimiento: "LA PAZ",
      });
      expect(result.lugarNacimiento).toBe("LA PAZ");
    });
  });

  describe("updateEstudianteDto", () => {
    it("should accept partial update", () => {
      const result = updateEstudianteDto.parse({ nombre: "NUEVO NOMBRE" });
      expect(result.nombre).toBe("NUEVO NOMBRE");
    });

    it("should accept estado and appHabilitada", () => {
      const result = updateEstudianteDto.parse({
        estado: false,
        appHabilitada: true,
      });
      expect(result.estado).toBe(false);
      expect(result.appHabilitada).toBe(true);
    });

    it("should reject invalid CI when provided", () => {
      expect(() =>
        updateEstudianteDto.parse({ ci: "abc" })
      ).toThrow();
    });

    it("should accept empty object", () => {
      const result = updateEstudianteDto.parse({});
      expect(result).toBeDefined();
    });
  });

  describe("createContactoEstudianteDto", () => {
    it("should accept valid contacto", () => {
      const result = createContactoEstudianteDto.parse({
        nombreCompleto: "MARIA GARCIA",
        relacion: "MADRE",
        telefono: "712345678",
      });
      expect(result.nombreCompleto).toBe("MARIA GARCIA");
    });

    it("should reject short telefono", () => {
      expect(() =>
        createContactoEstudianteDto.parse({
          nombreCompleto: "MARIA GARCIA",
          relacion: "MADRE",
          telefono: "123",
        })
      ).toThrow();
    });
  });

  describe("updateContactoEstudianteDto", () => {
    it("should accept partial contacto update", () => {
      const result = updateContactoEstudianteDto.parse({
        telefono: "712345678",
      });
      expect(result.telefono).toBe("712345678");
    });
  });
});
