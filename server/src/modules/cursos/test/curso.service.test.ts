import { CursoService } from "@/modules/cursos/curso.service";

jest.mock("@/modules/cursos/curso.repository", () => ({
  CursoRepository: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    createParalelo: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    findManyParalelos: jest.fn(),
    updateParalelo: jest.fn(),
    deleteParalelo: jest.fn(),
    createHorario: jest.fn(),
    updateHorario: jest.fn(),
    deleteHorario: jest.fn(),
    deleteManyHorarios: jest.fn(),
    upsertPolitica: jest.fn(),
    transaction: jest.fn((fn: any) => fn({})),
  },
}));

import { CursoRepository } from "@/modules/cursos/curso.repository";

describe("CursoService", () => {
  const mockCurso = {
    id: "curso-1",
    nombre: "MATEMATICAS",
    costo: 500,
    fechaInicio: new Date("2026-01-01"),
    fechaFin: new Date("2026-06-30"),
    estado: true,
    modalidadId: "mod-1",
    programaId: "prog-1",
    periodoId: "per-1",
    creadoEn: new Date("2024-01-01"),
    actualizadoEn: new Date("2024-01-01"),
    creadoPorUser: null,
    actualizadoPorUser: null,
    modalidades: { id: "mod-1", nombre: "PRESENCIAL" },
    programas: { id: "prog-1", nombre: "PROGRAMA 1" },
    periodos_academicos: { id: "per-1", nombre: "GESTION 2026" },
    paralelos: [],
    politicas_calificacion: null,
  };

  const mockTx: any = {
    cursos: { delete: jest.fn(), findUnique: jest.fn() },
    horarios_curso: { findFirst: jest.fn() },
    paralelos: { findMany: jest.fn() },
  };

  beforeEach(() => {
    jest.resetAllMocks();
    (CursoRepository.transaction as jest.Mock).mockImplementation((fn: any) =>
      fn(mockTx),
    );
  });

  describe("list", () => {
    it("should return paginated cursos", async () => {
      (CursoRepository.count as jest.Mock).mockResolvedValue(1);
      (CursoRepository.findMany as jest.Mock).mockResolvedValue([mockCurso]);

      const result = await CursoService.list({ page: 1, limit: 10 });
      expect(result.cursos).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("getById", () => {
    it("should return curso when found", async () => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(mockCurso);

      const result = await CursoService.getById("curso-1");
      expect(result.nombre).toBe("MATEMATICAS");
    });

    it("should throw when not found", async () => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(CursoService.getById("nonexistent")).rejects.toThrow(
        "Curso no encontrado",
      );
    });
  });

  describe("create", () => {
    it("should throw on duplicate nombre in periodo", async () => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(mockCurso);

      await expect(
        CursoService.create(
          {
            nombre: "MATEMATICAS",
            costo: 500,
            fechaInicio: new Date("2026-01-01"),
            fechaFin: new Date("2026-06-30"),
            modalidadId: "mod-1",
            programaId: "prog-1",
            periodoId: "per-1",
            paralelos: [
              {
                codigo: "A",
                nombre: "PARALELO A",
                turno: "MANANA",
                docenteId: "doc-1",
                horarios: [],
              },
            ],
            politicaCalificacion: {
              puntajeMinAprobacion: 51,
              asistenciaMinPct: 80,
            },
          },
          "user-1",
        ),
      ).rejects.toThrow("Ya existe un curso con este nombre en el periodo");
    });

    it("should create curso when no duplicate", async () => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(null);
      (CursoRepository.create as jest.Mock).mockResolvedValue(mockCurso);
      (CursoRepository.createParalelo as jest.Mock).mockResolvedValue({
        id: "par-1",
        horarios_curso: [],
      });
      (CursoRepository.findUnique as jest.Mock).mockResolvedValue(mockCurso);

      const result = await CursoService.create(
        {
          nombre: "MATEMATICAS",
          costo: 500,
          fechaInicio: new Date("2026-01-01"),
          fechaFin: new Date("2026-06-30"),
          modalidadId: "mod-1",
          programaId: "prog-1",
          periodoId: "per-1",
          paralelos: [
            {
              codigo: "A",
              nombre: "PARALELO A",
              turno: "MANANA",
              docenteId: "doc-1",
              horarios: [],
            },
          ],
          politicaCalificacion: {
            puntajeMinAprobacion: 51,
            asistenciaMinPct: 80,
          },
        },
        "user-1",
      );
      expect(result.nombre).toBe("MATEMATICAS");
    });
  });

  describe("delete", () => {
    it("should delete existing curso", async () => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(mockCurso);

      const result = await CursoService.delete("curso-1");
      expect(result.deleted).toBe(true);
    });
  });

  describe("update · sincronización de horarios", () => {
    const horarioEnDb = {
      id: "h-1",
      paraleloId: "par-1",
      aulaId: "aula-1",
      diaSemana: "LUNES",
      horaInicio: "09:00",
      horaFin: "11:00",
    };

    const cursoConParalelo = {
      ...mockCurso,
      paralelos: [
        {
          id: "par-1",
          codigo: "A",
          creadoEn: new Date("2024-01-01"),
          actualizadoEn: new Date("2024-01-01"),
          horarios_curso: [horarioEnDb],
        },
      ],
    };

    beforeEach(() => {
      (CursoRepository.findFirst as jest.Mock).mockResolvedValue(
        cursoConParalelo,
      );
      (CursoRepository.update as jest.Mock).mockResolvedValue(cursoConParalelo);
      (CursoRepository.findManyParalelos as jest.Mock).mockResolvedValue([
        { id: "par-1", codigo: "A", horarios_curso: [horarioEnDb] },
      ]);
      (CursoRepository.updateParalelo as jest.Mock).mockResolvedValue({
        id: "par-1",
      });
      (CursoRepository.updateHorario as jest.Mock).mockResolvedValue(
        horarioEnDb,
      );
      (CursoRepository.createHorario as jest.Mock).mockResolvedValue(
        horarioEnDb,
      );
      (CursoRepository.deleteHorario as jest.Mock).mockResolvedValue(
        horarioEnDb,
      );
      mockTx.cursos.findUnique.mockResolvedValue(cursoConParalelo);
    });

    it("reconoce el bloque existente por su día y franja aunque el cliente no envíe el id", async () => {
      await CursoService.update("curso-1", {
        paralelos: [
          {
            id: "par-1",
            horarios: [
              {
                aulaId: "aula-1",
                diaSemana: "LUNES",
                horaInicio: "09:00",
                horaFin: "11:00",
              },
            ],
          },
        ],
      });

      expect(CursoRepository.createHorario).not.toHaveBeenCalled();
      expect(CursoRepository.deleteHorario).not.toHaveBeenCalled();
      expect(CursoRepository.updateHorario).toHaveBeenCalledWith(
        {
          where: { id: "h-1" },
          data: expect.objectContaining({ horaInicio: "09:00" }),
        },
        mockTx,
      );
    });

    it("borra antes de crear para no chocar con la restricción única", async () => {
      await CursoService.update("curso-1", {
        paralelos: [
          {
            id: "par-1",
            horarios: [
              {
                aulaId: "aula-1",
                diaSemana: "MIERCOLES",
                horaInicio: "09:00",
                horaFin: "11:00",
              },
            ],
          },
        ],
      });

      const ordenBorrado = (CursoRepository.deleteHorario as jest.Mock).mock
        .invocationCallOrder[0];
      const ordenCreacion = (CursoRepository.createHorario as jest.Mock).mock
        .invocationCallOrder[0];

      expect(ordenBorrado).toBeLessThan(ordenCreacion);
    });

    it("rechaza dos bloques idénticos del mismo paralelo", async () => {
      const bloque = {
        aulaId: "aula-1",
        diaSemana: "LUNES" as const,
        horaInicio: "09:00",
        horaFin: "11:00",
      };

      await expect(
        CursoService.update("curso-1", {
          paralelos: [{ id: "par-1", horarios: [bloque, { ...bloque }] }],
        }),
      ).rejects.toThrow("tiene dos bloques en el mismo horario");

      expect(CursoRepository.createHorario).not.toHaveBeenCalled();
      expect(CursoRepository.updateHorario).not.toHaveBeenCalled();
    });
  });

  describe("bulkDisable", () => {
    it("should disable multiple cursos", async () => {
      (CursoRepository.updateMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await CursoService.bulkDisable(["curso-1", "curso-2"]);
      expect(result.modified).toBe(2);
    });
  });
});
