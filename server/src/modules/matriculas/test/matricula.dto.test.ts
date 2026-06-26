import {
  createMatriculaDto,
  updateMatriculaDto,
  createEstudianteMatriculaDto,
  createContactoDto,
} from "@/modules/matriculas/matricula.dto";

describe("Matricula DTO Validation", () => {
  describe("createEstudianteMatriculaDto", () => {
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
      const result = createEstudianteMatriculaDto.parse(validData);
      expect(result.nombre).toBe("JUAN");
    });

    it("should reject invalid CI", () => {
      expect(() =>
        createEstudianteMatriculaDto.parse({ ...validData, ci: "abc" })
      ).toThrow();
    });

    it("should reject invalid email", () => {
      expect(() =>
        createEstudianteMatriculaDto.parse({ ...validData, correo: "invalid" })
      ).toThrow();
    });

    it("should reject invalid telefono", () => {
      expect(() =>
        createEstudianteMatriculaDto.parse({ ...validData, telefono: "123" })
      ).toThrow();
    });
  });

  describe("createContactoDto", () => {
    it("should accept valid data", () => {
      const result = createContactoDto.parse({
        nombreCompleto: "MARIA GARCIA",
        relacion: "MADRE",
        telefono: "712345678",
      });
      expect(result.relacion).toBe("MADRE");
    });

    it("should reject invalid telefono", () => {
      expect(() =>
        createContactoDto.parse({
          nombreCompleto: "MARIA GARCIA",
          relacion: "MADRE",
          telefono: "123",
        })
      ).toThrow();
    });
  });

  describe("createMatriculaDto", () => {
    it("should accept valid data with existing estudianteId", () => {
      const result = createMatriculaDto.parse({
        estudianteId: "550e8400-e29b-41d4-a716-446655440000",
        paraleloId: "550e8400-e29b-41d4-a716-446655440001",
        tipoPago: "CONTADO" as const,
      });
      expect(result.tipoPago).toBe("CONTADO");
    });

    it("should accept MENSUAL tipoPago", () => {
      const result = createMatriculaDto.parse({
        estudianteId: "550e8400-e29b-41d4-a716-446655440000",
        paraleloId: "550e8400-e29b-41d4-a716-446655440001",
        tipoPago: "MENSUAL" as const,
      });
      expect(result.tipoPago).toBe("MENSUAL");
    });

    it("should accept new estudiante with contactos", () => {
      const result = createMatriculaDto.parse({
        estudiante: {
          apellido: "PEREZ",
          segundoApellido: "GARCIA",
          nombre: "JUAN",
          ci: "12345678",
          correo: "juan@example.com",
          telefono: "71234567",
          genero: "MASCULINO",
          fechaNacimiento: new Date("2000-01-01"),
        },
        contactos: [
          {
            nombreCompleto: "MARIA GARCIA",
            relacion: "MADRE",
            telefono: "712345678",
          },
        ],
        paraleloId: "550e8400-e29b-41d4-a716-446655440001",
        tipoPago: "CONTADO",
      });
      expect(result.contactos).toHaveLength(1);
    });

    it("should reject missing contactos for new estudiante", () => {
      expect(() =>
        createMatriculaDto.parse({
          estudiante: {
            apellido: "PEREZ",
            segundoApellido: "GARCIA",
            nombre: "JUAN",
            ci: "12345678",
            correo: "juan@example.com",
            telefono: "71234567",
            genero: "MASCULINO",
            fechaNacimiento: new Date("2000-01-01"),
          },
          paraleloId: "550e8400-e29b-41d4-a716-446655440001",
          tipoPago: "CONTADO",
        })
      ).toThrow();
    });

    it("should reject invalid tipoPago", () => {
      expect(() =>
        createMatriculaDto.parse({
          estudianteId: "550e8400-e29b-41d4-a716-446655440000",
          paraleloId: "550e8400-e29b-41d4-a716-446655440001",
          tipoPago: "INVALID" as any,
        })
      ).toThrow();
    });
  });

  describe("updateMatriculaDto", () => {
    it("should accept partial update", () => {
      const result = updateMatriculaDto.parse({ estado: false });
      expect(result.estado).toBe(false);
    });

    it("should accept empty object", () => {
      const result = updateMatriculaDto.parse({});
      expect(result).toBeDefined();
    });
  });
});
