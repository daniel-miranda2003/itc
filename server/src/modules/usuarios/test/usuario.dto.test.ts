import {
  createUsuarioDto,
  updateUsuarioDto,
  bulkDisableDto,
} from "@/modules/usuarios/usuario.dto";

describe("Usuario DTO Validation", () => {
  describe("createUsuarioDto", () => {
    it("should accept valid user creation data", () => {
      const result = createUsuarioDto.parse({
        correo: "user@example.com",
        nombreUsuario: "john_doe",
        rolId: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.correo).toBe("user@example.com");
      expect(result.nombreUsuario).toBe("john_doe");
      expect(result.rolId).toBe("550e8400-e29b-41d4-a716-446655440000");
    });

    it("should reject invalid email", () => {
      expect(() =>
        createUsuarioDto.parse({
          correo: "not-an-email",
          nombreUsuario: "john_doe",
          rolId: "550e8400-e29b-41d4-a716-446655440000",
        })
      ).toThrow();
    });

    it("should reject short username", () => {
      expect(() =>
        createUsuarioDto.parse({
          correo: "user@example.com",
          nombreUsuario: "ab",
          rolId: "550e8400-e29b-41d4-a716-446655440000",
        })
      ).toThrow();
    });

    it("should reject non-UUID rolId", () => {
      expect(() =>
        createUsuarioDto.parse({
          correo: "user@example.com",
          nombreUsuario: "john_doe",
          rolId: "not-a-uuid",
        })
      ).toThrow();
    });
  });

  describe("updateUsuarioDto", () => {
    it("should accept partial update data", () => {
      const result = updateUsuarioDto.parse({
        nombreUsuario: "updated_name",
      });
      expect(result.nombreUsuario).toBe("updated_name");
    });

    it("should accept full update data", () => {
      const result = updateUsuarioDto.parse({
        correo: "new@example.com",
        nombreUsuario: "new_name",
        rolId: "550e8400-e29b-41d4-a716-446655440000",
        estado: true,
      });
      expect(result.correo).toBe("new@example.com");
      expect(result.estado).toBe(true);
    });

    it("should accept empty object (no updates)", () => {
      const result = updateUsuarioDto.parse({});
      expect(result).toEqual({});
    });

    it("should reject invalid UUID for rolId", () => {
      expect(() =>
        updateUsuarioDto.parse({ rolId: "bad-uuid" })
      ).toThrow();
    });

    it("should reject short username in update", () => {
      expect(() =>
        updateUsuarioDto.parse({ nombreUsuario: "ab" })
      ).toThrow();
    });
  });

  describe("bulkDisableDto", () => {
    it("should accept valid IDs array", () => {
      const result = bulkDisableDto.parse({
        ids: [
          "550e8400-e29b-41d4-a716-446655440000",
          "660e8400-e29b-41d4-a716-446655440001",
        ],
      });
      expect(result.ids).toHaveLength(2);
    });

    it("should reject empty IDs array", () => {
      expect(() => bulkDisableDto.parse({ ids: [] })).toThrow();
    });

    it("should reject non-UUID in IDs", () => {
      expect(() =>
        bulkDisableDto.parse({ ids: ["not-a-uuid"] })
      ).toThrow();
    });
  });
});
