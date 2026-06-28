import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    put: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { adminPanelService } from "@/modules/admin-panel/services/adminPanelService";

describe("adminPanelService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listarParalelos", () => {
    it("should call GET /admin-panel/paralelos", async () => {
      const mockResp = { data: { success: true, data: [{ id: "p1", codigo: "PAR-A" }] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await adminPanelService.listarParalelos();
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("detalleParalelo", () => {
    it("should call GET /admin-panel/paralelos/:id", async () => {
      const mockResp = { data: { success: true, data: { paraleloId: "p1", paraleloNombre: "Paralelo A" } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await adminPanelService.detalleParalelo("p1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("actividadesDeParalelo", () => {
    it("should call GET /admin-panel/paralelos/:id/actividades", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await adminPanelService.actividadesDeParalelo("p1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1/actividades");
    });
  });

  describe("crearActividad", () => {
    it("should call POST /admin-panel/paralelos/:id/actividades", async () => {
      const mockResp = { data: { success: true, data: { id: "act-1", titulo: "EXAMEN" } } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const payload = { titulo: "Examen", tipo: "EXAMEN", pesoPct: 30 };
      const result = await adminPanelService.crearActividad("p1", payload);
      expect(apiClient.post).toHaveBeenCalledWith("/admin-panel/paralelos/p1/actividades", payload);
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("actualizarActividad", () => {
    it("should call PATCH /admin-panel/actividades/:id", async () => {
      const mockResp = { data: { success: true, data: { id: "act-1", titulo: "UPDATED" } } };
      (apiClient.patch as any).mockResolvedValue(mockResp);

      const payload = { titulo: "Updated" };
      const result = await adminPanelService.actualizarActividad("act-1", payload);
      expect(apiClient.patch).toHaveBeenCalledWith("/admin-panel/actividades/act-1", payload);
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("eliminarActividad", () => {
    it("should call DELETE /admin-panel/actividades/:id", async () => {
      const mockResp = { data: { success: true, data: { deleted: true } } };
      (apiClient.delete as any).mockResolvedValue(mockResp);

      const result = await adminPanelService.eliminarActividad("act-1");
      expect(apiClient.delete).toHaveBeenCalledWith("/admin-panel/actividades/act-1");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("horarioParalelo", () => {
    it("should call GET /admin-panel/paralelos/:id/horario", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await adminPanelService.horarioParalelo("p1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1/horario");
    });
  });

  describe("calificacionesDeActividad", () => {
    it("should call GET /admin-panel/actividades/:id/calificaciones", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await adminPanelService.calificacionesDeActividad("act-1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/actividades/act-1/calificaciones");
    });
  });

  describe("guardarCalificaciones", () => {
    it("should call POST /admin-panel/actividades/:id/calificaciones", async () => {
      const mockResp = { data: { success: true, message: "Guardadas" } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const payload = { registros: [{ estudianteId: "e1", puntaje: 90 }] };
      const result = await adminPanelService.guardarCalificaciones("act-1", payload);
      expect(apiClient.post).toHaveBeenCalledWith("/admin-panel/actividades/act-1/calificaciones", payload);
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("publicarCalificaciones", () => {
    it("should call POST /admin-panel/actividades/:id/publicar", async () => {
      const mockResp = { data: { success: true } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      await adminPanelService.publicarCalificaciones("act-1");
      expect(apiClient.post).toHaveBeenCalledWith("/admin-panel/actividades/act-1/publicar");
    });
  });

  describe("despublicarCalificaciones", () => {
    it("should call POST /admin-panel/actividades/:id/despublicar", async () => {
      const mockResp = { data: { success: true } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      await adminPanelService.despublicarCalificaciones("act-1");
      expect(apiClient.post).toHaveBeenCalledWith("/admin-panel/actividades/act-1/despublicar");
    });
  });

  describe("asistenciasDeParalelo", () => {
    it("should call GET /admin-panel/paralelos/:id/asistencias with fecha", async () => {
      const mockResp = { data: { success: true, data: [] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      await adminPanelService.asistenciasDeParalelo("p1", "2026-03-10");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1/asistencias", {
        params: { fecha: "2026-03-10" },
      });
    });
  });

  describe("guardarAsistencias", () => {
    it("should call POST /admin-panel/paralelos/:id/asistencias", async () => {
      const mockResp = { data: { success: true, message: "Guardadas" } };
      (apiClient.post as any).mockResolvedValue(mockResp);

      const payload = { fecha: "2026-03-10", registros: [{ estudianteId: "e1", estadoAsistencia: "PRESENTE" }] };
      const result = await adminPanelService.guardarAsistencias("p1", payload);
      expect(apiClient.post).toHaveBeenCalledWith("/admin-panel/paralelos/p1/asistencias", payload);
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("diasClaseParalelo", () => {
    it("should call GET /admin-panel/paralelos/:id/dias-clase", async () => {
      const mockResp = { data: { success: true, data: ["LUNES", "MIERCOLES"] } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await adminPanelService.diasClaseParalelo("p1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1/dias-clase");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("politicasCalificacion", () => {
    it("should call GET /admin-panel/paralelos/:id/politicas-calificacion", async () => {
      const mockResp = { data: { success: true, data: { puntajeMinAprobacion: 51, asistenciaMinPct: 70 } } };
      (apiClient.get as any).mockResolvedValue(mockResp);

      const result = await adminPanelService.politicasCalificacion("p1");
      expect(apiClient.get).toHaveBeenCalledWith("/admin-panel/paralelos/p1/politicas-calificacion");
      expect(result).toEqual(mockResp.data);
    });
  });

  describe("actualizarPoliticas", () => {
    it("should call PUT /admin-panel/paralelos/:id/politicas-calificacion", async () => {
      const mockResp = { data: { success: true, data: { puntajeMinAprobacion: 51, asistenciaMinPct: 75 } } };
      (apiClient.put as any).mockResolvedValue(mockResp);

      const payload = { puntajeMinAprobacion: 51, asistenciaMinPct: 75 };
      const result = await adminPanelService.actualizarPoliticas("p1", payload);
      expect(apiClient.put).toHaveBeenCalledWith("/admin-panel/paralelos/p1/politicas-calificacion", payload);
      expect(result).toEqual(mockResp.data);
    });
  });
});
