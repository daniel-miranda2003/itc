import { AdminPanelService } from "@/modules/admin-panel/adminPanel.service";

jest.mock("@/modules/admin-panel/adminPanel.repository", () => ({
  AdminPanelRepository: {
    findAllParalelos: jest.fn(),
    findParaleloById: jest.fn(),
    findEstudiantesByParaleloId: jest.fn(),
    findHorariosByParaleloId: jest.fn(),
    findActividadesByParaleloId: jest.fn(),
    createActividad: jest.fn(),
    findActividadById: jest.fn(),
    updateActividad: jest.fn(),
    findCalificacionesByActividadId: jest.fn(),
    upsertCalificacion: jest.fn(),
    updateManyCalificaciones: jest.fn(),
    findAsistenciasByParaleloId: jest.fn(),
    upsertAsistencia: jest.fn(),
    findMatriculasByParalelo: jest.fn(),
    findDiasClaseByParaleloId: jest.fn(),
    findFeriadoByFecha: jest.fn(),
    findPoliticasByCursoId: jest.fn(),
    upsertPoliticas: jest.fn(),
  },
}));

import { AdminPanelRepository } from "@/modules/admin-panel/adminPanel.repository";

const mockParalelo = (overrides = {}) => ({
  id: "paralelo-1",
  codigo: "PAR-A",
  nombre: "Paralelo A",
  turno: "MAÑANA",
  cursoId: "curso-1",
  docenteId: "docente-1",
  cursos: {
    nombre: "Curso 1",
    modalidades: { nombre: "Presencial" },
    programas: { nombre: "Programa 1" },
    periodos_academicos: { nombre: "GESTIÓN I-2026" },
    fechaInicio: new Date("2026-01-01"),
    fechaFin: new Date("2026-06-30"),
  },
  docentes: { nombre: "Juan", apellido: "Perez" },
  _count: { matriculas: 15 },
  ...overrides,
});

describe("AdminPanelService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("listarParalelos", () => {
    it("should return mapped paralelos", async () => {
      (AdminPanelRepository.findAllParalelos as jest.Mock).mockResolvedValue([mockParalelo()]);
      const result = await AdminPanelService.listarParalelos();
      expect(result).toHaveLength(1);
      expect(result[0].codigo).toBe("PAR-A");
      expect(result[0].cursoNombre).toBe("Curso 1");
      expect(result[0].estudiantesCount).toBe(15);
    });
  });

  describe("detalleParalelo", () => {
    it("should return paralelo detail", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(mockParalelo());
      (AdminPanelRepository.findEstudiantesByParaleloId as jest.Mock).mockResolvedValue([
        { estudiantes: { id: "e1", nombre: "Ana", apellido: "Garcia", segundoApellido: "", ci: "123", correo: "ana@test.com", telefono: "123456" } },
      ]);
      (AdminPanelRepository.findHorariosByParaleloId as jest.Mock).mockResolvedValue([
        { id: "h1", diaSemana: "LUNES", horaInicio: "08:00", horaFin: "10:00", aulas: { nombre: "Aula 1", codigo: "A1" } },
      ]);

      const result = await AdminPanelService.detalleParalelo("paralelo-1");
      expect(result.paraleloId).toBe("paralelo-1");
      expect(result.estudiantes).toHaveLength(1);
      expect(result.horarios).toHaveLength(1);
      expect(result.estudiantesCount).toBe(1);
    });

    it("should throw when paralelo not found", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(null);
      await expect(AdminPanelService.detalleParalelo("nonexistent")).rejects.toThrow("Paralelo no encontrado");
    });
  });

  describe("actividadesDeParalelo", () => {
    it("should return actividades", async () => {
      const mockActividades = [
        {
          id: "act-1",
          titulo: "EXAMEN",
          descripcion: "Examen final",
          tipo: "EXAMEN",
          pesoPct: 30,
          fechaEntrega: new Date("2026-03-15"),
          publicada: true,
          estado: true,
          docenteId: "doc-1",
          docentes: { nombre: "Juan", apellido: "Perez" },
          paraleloId: "paralelo-1",
          paralelos: { nombre: "Paralelo A" },
          creadoEn: new Date(),
          actualizadoEn: new Date(),
        },
      ];
      (AdminPanelRepository.findActividadesByParaleloId as jest.Mock).mockResolvedValue(mockActividades);

      const result = await AdminPanelService.actividadesDeParalelo("paralelo-1");
      expect(result).toHaveLength(1);
      expect(result[0].titulo).toBe("EXAMEN");
    });
  });

  describe("crearActividad", () => {
    it("should create a new actividad", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(mockParalelo());
      (AdminPanelRepository.createActividad as jest.Mock).mockResolvedValue({
        id: "act-1",
        titulo: "TRABAJO",
        descripcion: "Trabajo práctico",
        tipo: "TAREA",
        pesoPct: 20,
        fechaEntrega: null,
        publicada: false,
        estado: true,
        docenteId: "docente-1",
        paraleloId: "paralelo-1",
        creadoEn: new Date(),
        actualizadoEn: new Date(),
      });

      const result = await AdminPanelService.crearActividad("paralelo-1", {
        titulo: "Trabajo",
        descripcion: "Trabajo práctico",
        tipo: "TAREA",
        pesoPct: 20,
      }, "user-1");

      expect(result.titulo).toBe("TRABAJO");
      expect(result.tipo).toBe("TAREA");
    });

    it("should throw when paralelo not found", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(null);
      await expect(AdminPanelService.crearActividad("nonexistent", { titulo: "Test", tipo: "TAREA" }, "user-1")).rejects.toThrow("Paralelo no encontrado");
    });
  });

  describe("calificacionesDeActividad", () => {
    it("should return existing calificaciones", async () => {
      const mockCalifs = [
        {
          id: "cal-1",
          actividadId: "act-1",
          estudianteId: "e1",
          puntaje: 85,
          retroalimentacion: "Buen trabajo",
          publicada: true,
          estudiantes: { nombre: "Ana", apellido: "Garcia", segundoApellido: "" },
        },
      ];
      (AdminPanelRepository.findCalificacionesByActividadId as jest.Mock).mockResolvedValue(mockCalifs);

      const result = await AdminPanelService.calificacionesDeActividad("act-1");
      expect(result).toHaveLength(1);
      expect(result[0].puntaje).toBe(85);
    });

    it("should create empty calificaciones from matriculas when none exist", async () => {
      (AdminPanelRepository.findCalificacionesByActividadId as jest.Mock).mockResolvedValue([]);
      (AdminPanelRepository.findActividadById as jest.Mock).mockResolvedValue({ paraleloId: "paralelo-1" });
      (AdminPanelRepository.findMatriculasByParalelo as jest.Mock).mockResolvedValue([
        { estudiantes: { id: "e1", nombre: "Ana", apellido: "Garcia", segundoApellido: "" } },
      ]);

      const result = await AdminPanelService.calificacionesDeActividad("act-1");
      expect(result).toHaveLength(1);
      expect(result[0].puntaje).toBe(0);
    });
  });

  describe("guardarCalificaciones", () => {
    it("should upsert calificaciones", async () => {
      (AdminPanelRepository.upsertCalificacion as jest.Mock).mockResolvedValue({});

      const result = await AdminPanelService.guardarCalificaciones("act-1", {
        registros: [{ estudianteId: "e1", puntaje: 90 }],
      });

      expect(result.success).toBe(true);
      expect(AdminPanelRepository.upsertCalificacion).toHaveBeenCalled();
    });
  });

  describe("publicarCalificaciones", () => {
    it("should publish calificaciones", async () => {
      (AdminPanelRepository.updateManyCalificaciones as jest.Mock).mockResolvedValue({ count: 5 });
      (AdminPanelRepository.updateActividad as jest.Mock).mockResolvedValue({ id: "act-1", publicada: true });

      const result = await AdminPanelService.publicarCalificaciones("act-1");
      expect(result.publicada).toBe(true);
    });
  });

  describe("asistenciasDeParalelo", () => {
    it("should return existing asistencias", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(mockParalelo());
      (AdminPanelRepository.findFeriadoByFecha as jest.Mock).mockResolvedValue(null);
      (AdminPanelRepository.findAsistenciasByParaleloId as jest.Mock).mockResolvedValue([
        {
          id: "as-1",
          estudianteId: "e1",
          estadoAsistencia: "PRESENTE",
          entradaEn: new Date(),
          salidaEn: null,
          justificacion: null,
          estudiantes: { nombre: "Ana", apellido: "Garcia", segundoApellido: "", imagen: null },
        },
      ]);

      const result = await AdminPanelService.asistenciasDeParalelo("paralelo-1", "2026-03-10");
      expect(result).toHaveLength(1);
      expect(result[0].estadoAsistencia).toBe("PRESENTE");
    });

    it("should throw when paralelo not found", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(null);
      await expect(AdminPanelService.asistenciasDeParalelo("nonexistent", "2026-03-10")).rejects.toThrow("Paralelo no encontrado");
    });
  });

  describe("politicasCalificacion", () => {
    it("should return politicas from curso", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(mockParalelo());
      (AdminPanelRepository.findPoliticasByCursoId as jest.Mock).mockResolvedValue({
        cursoId: "curso-1",
        puntajeMinAprobacion: 51,
        asistenciaMinPct: 70,
      });

      const result = await AdminPanelService.politicasCalificacion("paralelo-1");
      expect(result).not.toBeNull();
      expect(result!.puntajeMinAprobacion).toBe(51);
    });

    it("should return null when no paralelo", async () => {
      (AdminPanelRepository.findParaleloById as jest.Mock).mockResolvedValue(null);
      const result = await AdminPanelService.politicasCalificacion("nonexistent");
      expect(result).toBeNull();
    });
  });

  describe("diasClaseParalelo", () => {
    it("should return unique day names", async () => {
      (AdminPanelRepository.findDiasClaseByParaleloId as jest.Mock).mockResolvedValue([
        { diaSemana: "LUNES" },
        { diaSemana: "MIERCOLES" },
        { diaSemana: "LUNES" },
      ]);

      const result = await AdminPanelService.diasClaseParalelo("paralelo-1");
      expect(result).toEqual(["LUNES", "MIERCOLES"]);
    });
  });
});
