import { EstudianteService } from "@/modules/estudiantes/estudiante.service";

jest.mock("@/config/db", () => ({
  db: {
    estudiantes: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateMany: jest.fn(),
      findUnique: jest.fn(),
    },
    contactos_estudiante: {
      create: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn((fn: any) => fn({})),
  },
}));

jest.mock("@/config/env", () => ({
  env: { BCRYPT_SALT_ROUNDS: 10 },
}));

jest.mock("@/modules/mail/mail.service", () => ({
  MailService: { sendUserPassword: jest.fn() },
}));

import { db } from "@/config/db";

describe("EstudianteService", () => {
  const mockEstudiante = {
    id: "est-1",
    nombre: "JUAN",
    apellido: "PEREZ",
    segundoApellido: "GARCIA",
    ci: "12345678",
    correo: "juan@example.com",
    telefono: "71234567",
    genero: "MASCULINO",
    fechaNacimiento: new Date("2000-01-01"),
    estado: true,
    appHabilitada: true,
    creadoEn: new Date("2024-01-01"),
    actualizadoEn: new Date("2024-01-01"),
    creadoPorUser: null,
    actualizadoPorUser: null,
    contactos_estudiante: [],
    matriculas: [],
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("list", () => {
    it("should return paginated estudiantes", async () => {
      (db.estudiantes.count as jest.Mock).mockResolvedValue(1);
      (db.estudiantes.findMany as jest.Mock).mockResolvedValue([mockEstudiante]);

      const result = await EstudianteService.list({ page: 1, limit: 10 });
      expect(result.estudiantes).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("getById", () => {
    it("should return estudiante when found", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(mockEstudiante);

      const result = await EstudianteService.getById("est-1");
      expect(result.nombre).toBe("JUAN");
    });

    it("should throw when not found", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(EstudianteService.getById("nonexistent")).rejects.toThrow(
        "Estudiante no encontrado"
      );
    });
  });

  describe("create", () => {
    it("should create estudiante", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(null);
      (db.estudiantes.create as jest.Mock).mockResolvedValue(mockEstudiante);

      const result = await EstudianteService.create(
        {
          apellido: "PEREZ",
          segundoApellido: "GARCIA",
          nombre: "JUAN",
          ci: "12345678",
          correo: "juan@example.com",
          telefono: "71234567",
          genero: "MASCULINO",
          fechaNacimiento: new Date("2000-01-01"),
        },
        "user-1"
      );
      expect(result.nombre).toBe("JUAN");
    });

    it("should throw on duplicate CI", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(mockEstudiante);

      await expect(
        EstudianteService.create(
          {
            apellido: "PEREZ",
            segundoApellido: "GARCIA",
            nombre: "JUAN",
            ci: "12345678",
            correo: "juan@example.com",
            telefono: "71234567",
            genero: "MASCULINO",
            fechaNacimiento: new Date("2000-01-01"),
          },
          "user-1"
        )
      ).rejects.toThrow("Ya existe un estudiante con esta cédula");
    });
  });

  describe("update", () => {
    it("should update existing estudiante", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(mockEstudiante);
      (db.estudiantes.update as jest.Mock).mockResolvedValue({
        ...mockEstudiante,
        nombre: "NUEVO",
      });

      const result = await EstudianteService.update("est-1", { nombre: "NUEVO" }, "user-1");
      expect(result.nombre).toBe("NUEVO");
    });
  });

  describe("delete", () => {
    it("should delete existing estudiante", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(mockEstudiante);
      (db.estudiantes.delete as jest.Mock).mockResolvedValue(mockEstudiante);

      const result = await EstudianteService.delete("est-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw when deleting non-existent", async () => {
      (db.estudiantes.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(EstudianteService.delete("nonexistent")).rejects.toThrow(
        "Estudiante no encontrado"
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple estudiantes", async () => {
      (db.estudiantes.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await EstudianteService.bulkDisable(["est-1", "est-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
