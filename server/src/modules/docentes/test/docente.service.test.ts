import { DocenteService } from "@/modules/docentes/docente.service";

jest.mock("@/config/db", () => ({
  db: {
    docentes: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateMany: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("@/config/env", () => ({
  env: { BCRYPT_SALT_ROUNDS: 10 },
}));

jest.mock("@/modules/mail/mail.service", () => ({
  MailService: { sendUserPassword: jest.fn() },
}));

import { db } from "@/config/db";
import bcrypt from "bcryptjs";

describe("DocenteService", () => {
  const mockDocente = {
    id: "doc-1",
    ci: "12345678",
    nombre: "JUAN",
    apellido: "PEREZ",
    segundoApellido: null,
    correo: "juan@example.com",
    telefono: "71234567",
    genero: "MASCULINO",
    fechaNacimiento: new Date("2000-01-01"),
    estado: true,
    creadoEn: new Date("2024-01-01"),
    actualizadoEn: new Date("2024-01-01"),
    creadoPorUser: null,
    actualizadoPorUser: null,
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("list", () => {
    it("should return paginated docentes", async () => {
      (db.docentes.count as jest.Mock).mockResolvedValue(1);
      (db.docentes.findMany as jest.Mock).mockResolvedValue([mockDocente]);

      const result = await DocenteService.list({ page: 1, limit: 10 });
      expect(result.docentes).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("getById", () => {
    it("should return docente when found", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(mockDocente);

      const result = await DocenteService.getById("doc-1");
      expect(result.nombre).toBe("JUAN");
    });

    it("should throw when not found", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(DocenteService.getById("nonexistent")).rejects.toThrow(
        "Docente no encontrado"
      );
    });
  });

  describe("create", () => {
    it("should create docente", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      (db.docentes.create as jest.Mock).mockResolvedValue(mockDocente);

      const result = await DocenteService.create(
        {
          ci: "12345678",
          nombre: "JUAN",
          apellido: "PEREZ",
          correo: "juan@example.com",
          telefono: "71234567",
          genero: "MASCULINO",
          fechaNacimiento: new Date("2000-01-01"),
        },
        "user-1"
      );
      expect(result.docente.nombre).toBe("JUAN");
    });

    it("should throw on duplicate CI", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(mockDocente);

      await expect(
        DocenteService.create(
          {
            ci: "12345678",
            nombre: "JUAN",
            apellido: "PEREZ",
            correo: "juan@example.com",
            telefono: "71234567",
            genero: "MASCULINO",
            fechaNacimiento: new Date("2000-01-01"),
          },
          "user-1"
        )
      ).rejects.toThrow("Ya existe un docente con esta cédula de identidad");
    });
  });

  describe("update", () => {
    it("should update existing docente", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(mockDocente);
      (db.docentes.update as jest.Mock).mockResolvedValue({
        ...mockDocente,
        nombre: "NUEVO",
      });

      const result = await DocenteService.update("doc-1", { nombre: "NUEVO" }, "user-1");
      expect(result.nombre).toBe("NUEVO");
    });
  });

  describe("delete", () => {
    it("should delete existing docente", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(mockDocente);
      (db.docentes.delete as jest.Mock).mockResolvedValue(mockDocente);

      const result = await DocenteService.delete("doc-1");
      expect(result.deleted).toBe(true);
    });

    it("should throw when deleting non-existent", async () => {
      (db.docentes.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(DocenteService.delete("nonexistent")).rejects.toThrow(
        "Docente no encontrado"
      );
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple docentes", async () => {
      (db.docentes.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await DocenteService.bulkDisable(["doc-1", "doc-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
