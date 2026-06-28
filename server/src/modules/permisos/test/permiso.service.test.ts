import { PermisoService } from "@/modules/permisos/permiso.service";

jest.mock("@/config/db", () => ({
  db: {
    permisos: {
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

jest.mock("@/config/env", () => ({
  env: {},
}));

import { db } from "@/config/db";

describe("PermisoService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("getById", () => {
    it("should return serialized permission when found", async () => {
      const mockPermiso = {
        id: "perm-1",
        nombre: "USUARIOS_LEER",
        descripcion: "Permite leer usuarios",
        modulo: "USUARIOS",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.permisos.findUnique as jest.Mock).mockResolvedValue(mockPermiso);

      const result = await PermisoService.getById("perm-1");
      expect(result).toBeDefined();
    });

    it("should throw error when permission not found", async () => {
      (db.permisos.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        PermisoService.delete("nonexistent"),
      ).rejects.toThrow(
        "Permiso no encontrado",
      );
    });
  });

  describe("getAll", () => {
    it("should return all permissions", async () => {
      const mockPermisos = [
        {
          id: "perm-1",
          nombre: "USUARIOS_LEER",
          descripcion: "Test",
          modulo: "USUARIOS",
          estado: true,
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.permisos.findMany as jest.Mock).mockResolvedValue(mockPermisos);

      const result = await PermisoService.getAll();
      expect(result).toHaveLength(1);
    });
  });

  describe("create", () => {
    it("should create a new permission", async () => {
      const mockPermiso = {
        id: "perm-1",
        nombre: "NUEVO_PERMISO",
        descripcion: "Test",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
      };

      (db.permisos.findFirst as jest.Mock).mockResolvedValue(null);
      (db.permisos.create as jest.Mock).mockResolvedValue(mockPermiso);
      (db.permisos.findUnique as jest.Mock).mockResolvedValue(mockPermiso);

      const result = await PermisoService.create(
        { nombre: "nuevo_permiso", descripcion: "Test" },
        "admin-1",
      );

      expect(result).toBeDefined();
    });

    it("should throw error when permission already exists", async () => {
      (db.permisos.findFirst as jest.Mock).mockResolvedValue({
        id: "existing",
        nombre: "EXISTING",
      });

      await expect(
        PermisoService.create({ nombre: "EXISTING" }, "admin-1"),
      ).rejects.toThrow("El permiso ya existe");
    });
  });

  describe("delete", () => {
    it("should delete existing permission", async () => {
      const mockPermiso = {
        id: "perm-1",
        nombre: "TEST",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
      };

      (db.permisos.findUnique as jest.Mock).mockResolvedValue(mockPermiso);
      (db.permisos.delete as jest.Mock).mockResolvedValue(mockPermiso);

      const result = await PermisoService.delete("perm-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw error when permission not found", async () => {
      (db.permisos.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(PermisoService.delete("nonexistent")).rejects.toThrow(
        "Permiso no encontrado",
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple permissions", async () => {
      (db.permisos.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await PermisoService.bulkDisable(["perm-1", "perm-2"]);
      expect(result.modified).toBe(2);
    });
  });

  describe("update", () => {
    it("should update permission successfully", async () => {
      const existingPermiso = {
        id: "perm-1",
        nombre: "USUARIOS_LEER",
        descripcion: "Original",
        modulo: "USUARIOS",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      const updatedPermiso = {
        ...existingPermiso,
        nombre: "USUARIOS_EDITAR",
        descripcion: "Updated",
        actualizadoEn: new Date(),
      };

      (db.permisos.findUnique as jest.Mock).mockResolvedValueOnce(existingPermiso);
      (db.permisos.findFirst as jest.Mock).mockResolvedValueOnce(null);
      (db.permisos.update as jest.Mock).mockResolvedValueOnce(updatedPermiso);
      (db.permisos.findUnique as jest.Mock).mockResolvedValueOnce(updatedPermiso);

      const result = await PermisoService.update("perm-1", { nombre: "usuarios_editar", descripcion: "Updated" }, "admin-1");
      expect(result).toBeDefined();
    });

    it("should throw error when permission not found", async () => {
      (db.permisos.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(PermisoService.update("nonexistent", { nombre: "test" })).rejects.toThrow("Permiso no encontrado");
    });

    it("should throw error on duplicate nombre", async () => {
      const existingPermiso = {
        id: "perm-1",
        nombre: "USUARIOS_LEER",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.permisos.findUnique as jest.Mock).mockResolvedValueOnce(existingPermiso);
      (db.permisos.findFirst as jest.Mock).mockResolvedValueOnce({ id: "perm-2", nombre: "DUPLICADO" });

      await expect(PermisoService.update("perm-1", { nombre: "duplicado" })).rejects.toThrow("El permiso ya existe");
    });
  });

  describe("list", () => {
    it("should return paginated permissions", async () => {
      const mockPermisos = [
        {
          id: "perm-1",
          nombre: "USUARIOS_LEER",
          descripcion: "Test",
          modulo: "USUARIOS",
          estado: true,
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.permisos.count as jest.Mock).mockResolvedValue(1);
      (db.permisos.findMany as jest.Mock).mockResolvedValue(mockPermisos);

      const result = await PermisoService.list({ page: 1, limit: 10 });
      expect(result.permisos).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
    });
  });
});
