import {
  createPermisoDto,
  updatePermisoDto,
  bulkDisableDto,
} from "@/modules/permisos/permiso.dto";

describe("Permiso DTO Validation", () => {
  describe("createPermisoDto", () => {
    it("should accept valid permission creation data", () => {
      const result = createPermisoDto.parse({
        nombre: "USUARIOS_LEER",
        descripcion: "Permite leer usuarios",
        modulo: "USUARIOS",
      });
      expect(result.nombre).toBe("USUARIOS_LEER");
      expect(result.descripcion).toBe("Permite leer usuarios");
      expect(result.modulo).toBe("USUARIOS");
    });

    it("should accept permission without optional fields", () => {
      const result = createPermisoDto.parse({ nombre: "USUARIOS_CREAR" });
      expect(result.nombre).toBe("USUARIOS_CREAR");
      expect(result.descripcion).toBeUndefined();
    });

    it("should reject empty nombre", () => {
      expect(() => createPermisoDto.parse({ nombre: "" })).toThrow();
    });
  });

  describe("updatePermisoDto", () => {
    it("should accept partial permission update", () => {
      const result = updatePermisoDto.parse({
        descripcion: "Updated description",
      });
      expect(result.descripcion).toBe("Updated description");
    });

    it("should accept full permission update", () => {
      const result = updatePermisoDto.parse({
        nombre: "USUARIOS_EDITAR",
        descripcion: "Updated",
        modulo: "USUARIOS",
        estado: false,
      });
      expect(result.estado).toBe(false);
    });

    it("should accept empty object", () => {
      const result = updatePermisoDto.parse({});
      expect(result).toEqual({});
    });

    it("should reject empty nombre string", () => {
      expect(() => updatePermisoDto.parse({ nombre: "" })).toThrow();
    });
  });

  describe("bulkDisableDto", () => {
    it("should accept valid UUIDs", () => {
      const result = bulkDisableDto.parse({
        ids: ["550e8400-e29b-41d4-a716-446655440000"],
      });
      expect(result.ids).toHaveLength(1);
    });

    it("should reject non-UUID", () => {
      expect(() =>
        bulkDisableDto.parse({ ids: ["not-a-uuid"] })
      ).toThrow();
    });

    it("should reject empty array", () => {
      expect(() => bulkDisableDto.parse({ ids: [] })).toThrow();
    });
  });
});
