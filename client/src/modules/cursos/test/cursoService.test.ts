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
import { cursoService } from "@/modules/cursos/services/cursoService";

describe("cursoService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAll should call GET /cursos", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith("/cursos", expect.any(Object));
    expect(result).toEqual(mockResp.data);
  });

  it("getById should call GET /cursos/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getById("1");
    expect(apiClient.get).toHaveBeenCalledWith("/cursos/1");
    expect(result).toEqual(mockResp.data);
  });

  it("create should call POST /cursos", async () => {
    const payload = { nombre: "CURSO" };
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await cursoService.create(payload as any);
    expect(apiClient.post).toHaveBeenCalledWith("/cursos", payload);
    expect(result).toEqual(mockResp.data);
  });

  it("update should call PATCH /cursos/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await cursoService.update("1", { nombre: "NUEVO" });
    expect(apiClient.patch).toHaveBeenCalledWith("/cursos/1", {
      nombre: "NUEVO",
    });
    expect(result).toEqual(mockResp.data);
  });

  it("delete should call DELETE /cursos/:id", async () => {
    const mockResp = { data: { success: true, data: { deleted: true } } };
    (apiClient.delete as any).mockResolvedValue(mockResp);
    const result = await cursoService.delete("1");
    expect(apiClient.delete).toHaveBeenCalledWith("/cursos/1");
    expect(result).toEqual(mockResp.data);
  });

  it("bulkDisable should call PATCH /cursos with ids", async () => {
    const mockResp = { data: { success: true, data: { modified: 2 } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await cursoService.bulkDisable(["1", "2"]);
    expect(apiClient.patch).toHaveBeenCalledWith("/cursos", {
      ids: ["1", "2"],
    });
    expect(result).toEqual(mockResp.data);
  });

  it("getDocentes should call GET /docentes", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getDocentes();
    expect(apiClient.get).toHaveBeenCalledWith("/docentes", expect.any(Object));
    expect(result).toEqual(mockResp.data);
  });

  it("getModalidades should call GET /modalidades", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getModalidades();
    expect(apiClient.get).toHaveBeenCalledWith(
      "/modalidades",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getProgramas should call GET /programas", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getProgramas();
    expect(apiClient.get).toHaveBeenCalledWith(
      "/programas",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getPeriodos should call GET /periodos-academicos", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getPeriodos();
    expect(apiClient.get).toHaveBeenCalledWith(
      "/periodos-academicos",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getAulas should call GET /aulas", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.getAulas();
    expect(apiClient.get).toHaveBeenCalledWith("/aulas", expect.any(Object));
    expect(result).toEqual(mockResp.data);
  });

  it("listarHorarios should call GET /cursos/:paraleloId/horarios", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.listarHorarios("par-1");
    expect(apiClient.get).toHaveBeenCalledWith("/cursos/par-1/horarios");
    expect(result).toEqual(mockResp.data);
  });

  it("disponibilidadAulas should call GET /aulas/disponibilidad", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await cursoService.disponibilidadAulas({
      diaSemana: "LUNES",
      horaInicio: "08:00",
      horaFin: "10:00",
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/aulas/disponibilidad",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });
});
