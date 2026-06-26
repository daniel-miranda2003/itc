import { SesionService } from "@/modules/sesiones/sesion.service";

jest.mock("@/config/db", () => ({
  db: {
    sesiones_login: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
  },
}));

import { db } from "@/config/db";

describe("SesionService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("listar", () => {
    it("should return paginated sessions", async () => {
      const mockSesiones = [
        {
          id: "session-1",
          usuarioId: "user-1",
          ip: "192.168.1.1",
          agenteUsuario: "Mozilla/5.0",
          iniciadaEn: new Date("2024-01-01"),
          finalizadaEn: null,
          creadoEn: new Date("2024-01-01"),
          usuario: {
            id: "user-1",
            nombreUsuario: "admin",
            correo: "admin@test.com",
            imagen: null,
          },
        },
      ];

      (db.sesiones_login.count as jest.Mock).mockResolvedValue(1);
      (db.sesiones_login.findMany as jest.Mock).mockResolvedValue(mockSesiones);

      const result = await SesionService.listar({ page: 1, limit: 20 });
      expect(result.sesiones).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.sesiones[0].ip).toBe("192.168.1.1");
    });

    it("should filter active sessions", async () => {
      (db.sesiones_login.count as jest.Mock).mockResolvedValue(0);
      (db.sesiones_login.findMany as jest.Mock).mockResolvedValue([]);

      const result = await SesionService.listar({
        activas: true,
        page: 1,
        limit: 20,
      });
      expect(result.sesiones).toHaveLength(0);
    });

    it("should filter by userId", async () => {
      (db.sesiones_login.count as jest.Mock).mockResolvedValue(0);
      (db.sesiones_login.findMany as jest.Mock).mockResolvedValue([]);

      await SesionService.listar({
        usuarioId: "user-1",
        page: 1,
        limit: 20,
      });

      expect(db.sesiones_login.findMany).toHaveBeenCalled();
    });
  });

  describe("listarActivas", () => {
    it("should return active sessions", async () => {
      const mockSesiones = [
        {
          id: "session-1",
          usuarioId: "user-1",
          ip: "192.168.1.1",
          iniciadaEn: new Date(),
          finalizadaEn: null,
          usuario: { id: "user-1", nombreUsuario: "admin" },
        },
      ];

      (db.sesiones_login.findMany as jest.Mock).mockResolvedValue(mockSesiones);

      const result = await SesionService.listarActivas();
      expect(result).toHaveLength(1);
      expect(db.sesiones_login.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { finalizadaEn: null },
        }),
      );
    });
  });

  describe("obtenerPorId", () => {
    it("should return session by id", async () => {
      const mockSesion = {
        id: "session-1",
        usuarioId: "user-1",
        ip: "192.168.1.1",
        iniciadaEn: new Date(),
        finalizadaEn: null,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
        usuario: {
          id: "user-1",
          nombreUsuario: "admin",
          correo: "admin@test.com",
          imagen: null,
          roles: { id: "role-1", nombre: "ADMINISTRADOR" },
        },
      };

      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue(mockSesion);

      const result = await SesionService.obtenerPorId("session-1");
      expect(result).toBeDefined();
      expect((result as any)!.id).toBe("session-1");
    });

    it("should return null for non-existent session", async () => {
      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await SesionService.obtenerPorId("nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("finalizarSesion", () => {
    it("should finalize an active session", async () => {
      const mockSesion = {
        id: "session-1",
        usuarioId: "user-1",
        ip: "192.168.1.1",
        iniciadaEn: new Date(),
        finalizadaEn: null,
        usuario: { id: "user-1", nombreUsuario: "admin" },
      };

      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue(mockSesion);
      (db.sesiones_login.update as jest.Mock).mockResolvedValue({
        ...mockSesion,
        finalizadaEn: new Date(),
      });

      const result = await SesionService.finalizarSesion("session-1");
      expect(result.finalizadaEn).toBeDefined();
    });

    it("should throw error for non-existent session", async () => {
      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        SesionService.finalizarSesion("nonexistent"),
      ).rejects.toThrow("Sesión no encontrada");
    });
  });
});
