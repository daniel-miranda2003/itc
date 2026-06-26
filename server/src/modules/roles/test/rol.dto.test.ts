import {
  createRolDto,
  updateRolDto,
  bulkDisableDto,
} from "@/modules/roles/rol.dto";

describe("Rol DTO Validation", () => {
  describe("createRolDto", () => {
    it("should accept valid role creation data", () => {
      const result = createRolDto.parse({
        nombre: "ADMINISTRADOR",
        estado: true,
        permisos: [],
      });
      expect(result.nombre).toBe("ADMINISTRADOR");
      expect(result.estado).toBe(true);
      expect(result.permisos).toEqual([]);
    });

    it("should accept role without explicit estado", () => {
      const result = createRolDto.parse({
        nombre: "GERENTE",
        permisos: [],
      });
      expect(result.estado).toBeUndefined();
    });

    it("should reject empty nombre", () => {
      expect(() =>
        createRolDto.parse({ nombre: "", permisos: [] })
      ).toThrow();
    });

    it("should accept role without permisos field", () => {
      const result = createRolDto.parse({ nombre: "TEST" });
      expect(result.nombre).toBe("TEST");
      expect(result.permisos).toBeUndefined();
    });

    it("should accept role with permisos", () => {
      const result = createRolDto.parse({
        nombre: "ADMINISTRADOR",
        permisos: [
          "550e8400-e29b-41d4-a716-446655440000",
          "660e8400-e29b-41d4-a716-446655440001",
        ],
      });
      expect(result.permisos).toHaveLength(2);
    });
  });

  describe("updateRolDto", () => {
    it("should accept partial role update", () => {
      const result = updateRolDto.parse({ nombre: "NUEVO_ROL" });
      expect(result.nombre).toBe("NUEVO_ROL");
    });

    it("should accept full role update", () => {
      const result = updateRolDto.parse({
        nombre: "ACTUALIZADO",
        estado: false,
        permisos: ["550e8400-e29b-41d4-a716-446655440000"],
      });
      expect(result.estado).toBe(false);
      expect(result.permisos).toHaveLength(1);
    });

    it("should accept empty object", () => {
      const result = updateRolDto.parse({});
      expect(result).toEqual({});
    });
  });

  describe("bulkDisableDto", () => {
    it("should accept valid IDs", () => {
      const result = bulkDisableDto.parse({
        ids: ["550e8400-e29b-41d4-a716-446655440000"],
      });
      expect(result.ids).toHaveLength(1);
    });

    it("should reject empty array", () => {
      expect(() => bulkDisableDto.parse({ ids: [] })).toThrow();
    });
  });
});
