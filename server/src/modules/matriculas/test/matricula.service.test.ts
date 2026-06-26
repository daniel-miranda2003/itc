import { MatriculaService } from "@/modules/matriculas/matricula.service";

jest.mock("@/config/db", () => ({
  db: {
    matriculas: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateMany: jest.fn(),
    },
    estudiantes: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    contactos_estudiante: {
      create: jest.fn(),
    },
    paralelos: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    horarios_curso: {
      findMany: jest.fn(),
    },
    $transaction: jest.fn((fn: any) => fn(db)),
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn().mockResolvedValue("hashed-password"),
}));

jest.mock("@/config/env", () => ({
  env: { BCRYPT_SALT_ROUNDS: 10 },
}));

import { db } from "@/config/db";

describe("MatriculaService", () => {
  const mockMatricula = {
    id: "mat-1",
    estudianteId: "est-1",
    paraleloId: "par-1",
    tipoPago: "CONTADO",
    estado: true,
    fechaMatricula: new Date("2024-01-15"),
    creadoEn: new Date("2024-01-01"),
    actualizadoEn: new Date("2024-01-01"),
    estudiantes: {
      id: "est-1",
      nombre: "JUAN",
      apellido: "PEREZ",
      ci: "12345678",
      correo: "juan@example.com",
      contactos_estudiante: [],
    },
    paralelos: {
      id: "par-1",
      codigo: "A",
      nombre: "PARALELO A",
      cursos: {
        id: "curso-1",
        nombre: "MATEMATICAS",
        costo: 500,
        fechaInicio: new Date("2026-01-01"),
        fechaFin: new Date("2026-06-30"),
        periodoId: "per-1",
        modalidades: { id: "mod-1", nombre: "PRESENCIAL" },
        programas: { id: "prog-1", nombre: "PROGRAMA 1" },
        periodos_academicos: { id: "per-1", nombre: "GESTION 2026" },
        politicas_calificacion: null,
      },
      docentes: { id: "doc-1", nombre: "JUAN", apellido: "PEREZ" },
      horarios_curso: [],
    },
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("list", () => {
    it("should return paginated matriculas", async () => {
      (db.matriculas.count as jest.Mock).mockResolvedValue(1);
      (db.matriculas.findMany as jest.Mock).mockResolvedValue([mockMatricula]);

      const result = await MatriculaService.list({ page: 1, limit: 10 });
      expect(result.matriculas).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("getById", () => {
    it("should return matricula when found", async () => {
      (db.matriculas.findFirst as jest.Mock).mockResolvedValue(mockMatricula);

      const result = await MatriculaService.getById("mat-1");
      expect(result.id).toBe("mat-1");
    });

    it("should throw when not found", async () => {
      (db.matriculas.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(MatriculaService.getById("nonexistent")).rejects.toThrow(
        "Matrícula no encontrada"
      );
    });
  });

  describe("update", () => {
    it("should update matricula", async () => {
      (db.matriculas.findFirst as jest.Mock).mockResolvedValue(mockMatricula);
      (db.matriculas.update as jest.Mock).mockResolvedValue({
        ...mockMatricula,
        tipoPago: "MENSUAL",
      });

      const result = await MatriculaService.update("mat-1", { tipoPago: "MENSUAL" }, "user-1");
      expect(result.tipoPago).toBe("MENSUAL");
    });
  });

  describe("delete", () => {
    it("should delete existing matricula", async () => {
      (db.matriculas.findFirst as jest.Mock).mockResolvedValue(mockMatricula);
      (db.matriculas.delete as jest.Mock).mockResolvedValue(mockMatricula);

      const result = await MatriculaService.delete("mat-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw when deleting non-existent", async () => {
      (db.matriculas.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(MatriculaService.delete("nonexistent")).rejects.toThrow(
        "Matrícula no encontrada"
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple matriculas", async () => {
      (db.matriculas.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await MatriculaService.bulkDisable(["mat-1", "mat-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
