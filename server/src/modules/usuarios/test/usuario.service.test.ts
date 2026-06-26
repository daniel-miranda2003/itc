import { UsuarioService } from "@/modules/usuarios/usuario.service";

jest.mock("@/config/db", () => ({
  db: {
    usuarios: {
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

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("@/config/env", () => ({
  env: {
    BCRYPT_SALT_ROUNDS: 10,
  },
}));

jest.mock("@/modules/mail/mail.service", () => ({
  MailService: {
    sendUserPassword: jest.fn(),
  },
}));

import { db } from "@/config/db";

describe("UsuarioService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("getById", () => {
    it("should return serialized user when found", async () => {
      const mockUser = {
        id: "user-1",
        correo: "test@example.com",
        nombreUsuario: "testuser",
        estado: true,
        roles: { id: "role-1", nombre: "ADMINISTRADOR" },
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.usuarios.findFirst as jest.Mock).mockResolvedValue(mockUser);

      const result = await UsuarioService.getById("user-1");
      expect(result.correo).toBe("test@example.com");
      expect(result.rol.nombre).toBe("ADMINISTRADOR");
    });

    it("should throw error when user not found", async () => {
      (db.usuarios.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(UsuarioService.getById("nonexistent")).rejects.toThrow(
        "Usuario no encontrado",
      );
    });
  });

  describe("getAll", () => {
    it("should return all users with filters", async () => {
      const mockUsers = [
        {
          id: "user-1",
          correo: "test@example.com",
          nombreUsuario: "testuser",
          estado: true,
          roles: { id: "role-1", nombre: "ADMINISTRADOR" },
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.usuarios.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await UsuarioService.getAll({ search: "test" });
      expect(result).toHaveLength(1);
      expect(result[0].correo).toBe("test@example.com");
    });
  });

  describe("list", () => {
    it("should return paginated users", async () => {
      const mockUsers = [
        {
          id: "user-1",
          correo: "test@example.com",
          nombreUsuario: "testuser",
          estado: true,
          roles: { id: "role-1", nombre: "ADMINISTRADOR" },
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          creadoPorUser: null,
          actualizadoPorUser: null,
        },
      ];

      (db.usuarios.count as jest.Mock).mockResolvedValue(1);
      (db.usuarios.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await UsuarioService.list({ page: 1, limit: 10 });
      expect(result.usuarios).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
    });
  });

  describe("delete", () => {
    it("should delete existing user", async () => {
      const mockUser = {
        id: "user-1",
        correo: "test@example.com",
        nombreUsuario: "testuser",
        roles: { id: "role-1", nombre: "ADMINISTRADOR" },
        creadoEn: new Date("2024-01-01"),
        actualizadoEn: new Date("2024-01-01"),
        creadoPorUser: null,
        actualizadoPorUser: null,
      };

      (db.usuarios.findFirst as jest.Mock).mockResolvedValue(mockUser);
      (db.usuarios.delete as jest.Mock).mockResolvedValue(mockUser);

      const result = await UsuarioService.delete("user-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw error when deleting non-existent user", async () => {
      (db.usuarios.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(UsuarioService.delete("nonexistent")).rejects.toThrow(
        "Usuario no encontrado",
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple users", async () => {
      (db.usuarios.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await UsuarioService.bulkDisable(["user-1", "user-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
