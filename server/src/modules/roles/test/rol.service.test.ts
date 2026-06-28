import { RolService } from "@/modules/roles/rol.service";

jest.mock("@/config/db", () => ({
  db: {
    roles: {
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

describe("RolService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("getById", () => {
    it("should return serialized role when found", async () => {
      const mockRol = {
        id: "role-1",
        nombre: "ADMINISTRADOR",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        _count: { usuarios: 5, permisos: 3 },
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.roles.findUnique as jest.Mock).mockResolvedValue(mockRol);

      const result = await RolService.getById("role-1");
      expect(result).toBeDefined();
    });

    it("should throw error when role not found", async () => {
      (db.roles.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(RolService.getById("nonexistent")).rejects.toThrow(
        "Rol no encontrado",
      );
    });
  });

  describe("getAll", () => {
    it("should return all roles", async () => {
      const mockRoles = [
        {
          id: "role-1",
          nombre: "ADMINISTRADOR",
          estado: true,
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          permisos: [],
          _count: { usuarios: 5, permisos: 3 },
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.roles.findMany as jest.Mock).mockResolvedValue(mockRoles);

      const result = await RolService.getAll();
      expect(result).toHaveLength(1);
    });
  });

  describe("create", () => {
    it("should create a new role", async () => {
      const mockRol = {
        id: "role-1",
        nombre: "TEST_ROL",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        _count: { usuarios: 0, permisos: 0 },
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.roles.findFirst as jest.Mock).mockResolvedValue(null);
      (db.roles.findUnique as jest.Mock).mockResolvedValue(mockRol);
      (db.roles.create as jest.Mock).mockResolvedValue(mockRol);
      (db.roles.findMany as jest.Mock).mockResolvedValue([mockRol]);

      const result = await RolService.create({
        nombre: "test_rol",
        estado: true,
        permisos: [],
      });

      expect(result).toBeDefined();
    });

    it("should throw error when role already exists", async () => {
      (db.roles.findFirst as jest.Mock).mockResolvedValue({
        id: "existing",
        nombre: "EXISTING",
      });

      await expect(
        RolService.create({ nombre: "EXISTING", estado: true, permisos: [] }),
      ).rejects.toThrow("El rol ya existe");
    });
  });

  describe("delete", () => {
    it("should delete role with no users", async () => {
      const mockRol = {
        id: "role-1",
        nombre: "TEST_ROL",
        estado: true,
        _count: { usuarios: 0 },
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.roles.findUnique as jest.Mock).mockResolvedValue(mockRol);
      (db.roles.delete as jest.Mock).mockResolvedValue(mockRol);

      const result = await RolService.delete("role-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw error when role has users", async () => {
      const mockRol = {
        id: "role-1",
        nombre: "TEST_ROL",
        estado: true,
        _count: { usuarios: 3 },
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.roles.findUnique as jest.Mock).mockResolvedValue(mockRol);

      await expect(RolService.delete("role-1")).rejects.toThrow(
        "No se puede eliminar un rol que tiene usuarios asignados",
      );
    });
  });

  describe("update", () => {
    it("should update role successfully", async () => {
      const existingRol = {
        id: "role-1",
        nombre: "TEST_ROL",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        _count: { usuarios: 0, permisos: 0 },
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      const updatedRol = { ...existingRol, nombre: "UPDATED_ROL" };

      (db.roles.findUnique as jest.Mock).mockResolvedValueOnce(existingRol);
      (db.roles.findFirst as jest.Mock).mockResolvedValueOnce(null);
      (db.roles.update as jest.Mock).mockResolvedValueOnce(updatedRol);
      (db.roles.findUnique as jest.Mock).mockResolvedValueOnce(updatedRol);
      (db.roles.findMany as jest.Mock).mockResolvedValue([updatedRol]);

      const result = await RolService.update("role-1", { nombre: "updated_rol" }, "admin-1");
      expect(result).toBeDefined();
    });

    it("should throw error when role not found", async () => {
      (db.roles.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(RolService.update("nonexistent", { nombre: "test" })).rejects.toThrow("Rol no encontrado");
    });

    it("should throw error on duplicate nombre", async () => {
      const existingRol = {
        id: "role-1",
        nombre: "TEST_ROL",
        estado: true,
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        permisos: [],
        _count: { usuarios: 0, permisos: 0 },
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.roles.findUnique as jest.Mock).mockResolvedValueOnce(existingRol);
      (db.roles.findFirst as jest.Mock).mockResolvedValueOnce({ id: "role-2", nombre: "DUPLICADO" });

      await expect(RolService.update("role-1", { nombre: "duplicado" })).rejects.toThrow("Ya existe otro rol con ese nombre");
    });
  });

  describe("list", () => {
    it("should return paginated roles", async () => {
      const mockRoles = [
        {
          id: "role-1",
          nombre: "ADMINISTRADOR",
          estado: true,
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          permisos: [],
          _count: { usuarios: 5, permisos: 3 },
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.roles.count as jest.Mock).mockResolvedValue(1);
      (db.roles.findMany as jest.Mock).mockResolvedValue(mockRoles);

      const result = await RolService.list({ page: 1, limit: 10 });
      expect(result.roles).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
    });

    it("should filter by search", async () => {
      (db.roles.count as jest.Mock).mockResolvedValue(0);
      (db.roles.findMany as jest.Mock).mockResolvedValue([]);

      await RolService.list({ page: 1, limit: 10, search: "admin" });
      expect(db.roles.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ nombre: { contains: "admin", mode: "insensitive" } }),
        }),
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple roles", async () => {
      (db.roles.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await RolService.bulkDisable(["role-1", "role-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
