import { AuditoriaService } from "@/modules/auditoria/auditoria.service";

jest.mock("@/config/db", () => ({
  db: {
    eventos_auditoria: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
  },
}));

import { db } from "@/config/db";

describe("AuditoriaService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("listar", () => {
    it("should return paginated events with filters", async () => {
      const mockEventos = [
        {
          id: "evt-1",
          usuarioId: "user-1",
          metodo: "POST",
          ruta: "/api/estudiantes",
          accion: "Creación de estudiante",
          ip: "192.168.1.1",
          agenteUsuario: "Mozilla/5.0",
          carga: { nombre: "Test" },
          creadoEn: new Date("2026-01-15"),
          usuarios_eventos_auditoria_usuarioIdTousuarios: {
            id: "user-1",
            nombreUsuario: "admin",
            correo: "admin@test.com",
          },
        },
      ];

      (db.eventos_auditoria.count as jest.Mock).mockResolvedValue(1);
      (db.eventos_auditoria.findMany as jest.Mock).mockResolvedValue(mockEventos);

      const result = await AuditoriaService.listar({ metodo: "POST", page: 1, limit: 20 });
      expect(result.eventos).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.eventos[0].metodo).toBe("POST");
      expect(result.eventos[0].usuario).toBeDefined();
      expect(result.eventos[0].usuario.nombreUsuario).toBe("admin");
    });

    it("should filter by date range", async () => {
      (db.eventos_auditoria.count as jest.Mock).mockResolvedValue(0);
      (db.eventos_auditoria.findMany as jest.Mock).mockResolvedValue([]);

      await AuditoriaService.listar({ desde: "2026-01-01", hasta: "2026-01-31" });
      expect(db.eventos_auditoria.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            creadoEn: expect.objectContaining({
              gte: expect.any(Date),
              lte: expect.any(Date),
            }),
          }),
        }),
      );
    });

    it("should apply pagination correctly", async () => {
      (db.eventos_auditoria.count as jest.Mock).mockResolvedValue(50);
      (db.eventos_auditoria.findMany as jest.Mock).mockResolvedValue([]);

      const result = await AuditoriaService.listar({ page: 2, limit: 10 });
      expect(result.totalPages).toBe(5);
      expect(db.eventos_auditoria.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 10 }),
      );
    });
  });

  describe("obtenerPorId", () => {
    it("should return event by id with user details", async () => {
      const mockEvento = {
        id: "evt-1",
        usuarioId: "user-1",
        metodo: "GET",
        ruta: "/api/test",
        accion: "Consulta",
        ip: "192.168.1.1",
        agenteUsuario: "Chrome",
        carga: null,
        creadoEn: new Date(),
        actualizadoEn: new Date(),
        usuarios_eventos_auditoria_usuarioIdTousuarios: {
          id: "user-1",
          nombreUsuario: "admin",
          correo: "admin@test.com",
          imagen: null,
        },
      };

      (db.eventos_auditoria.findUnique as jest.Mock).mockResolvedValue(mockEvento);

      const result = await AuditoriaService.obtenerPorId("evt-1");
      expect(result).not.toBeNull();
      expect(result!.id).toBe("evt-1");
      expect(result!.usuario.nombreUsuario).toBe("admin");
    });

    it("should return null for non-existent event", async () => {
      (db.eventos_auditoria.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await AuditoriaService.obtenerPorId("nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("suscripcionSSE", () => {
    it("should return emitter and cleanup function", async () => {
      (db.eventos_auditoria.findFirst as jest.Mock).mockResolvedValue({ id: "evt-last" });
      (db.eventos_auditoria.findUnique as jest.Mock).mockResolvedValue({ creadoEn: new Date() });
      (db.eventos_auditoria.findMany as jest.Mock).mockResolvedValue([]);

      const result = await AuditoriaService.suscripcionSSE();
      expect(result).toHaveProperty("emitter");
      expect(result).toHaveProperty("cleanup");
      expect(typeof result.cleanup).toBe("function");
      result.cleanup();
    });
  });

  describe("emitter", () => {
    it("should return an EventEmitter", () => {
      const emitter = AuditoriaService.emitter;
      expect(emitter).toBeDefined();
      expect(typeof emitter.emit).toBe("function");
    });
  });
});
