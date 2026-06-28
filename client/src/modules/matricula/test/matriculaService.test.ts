import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";
import { matriculaService } from "@/modules/matricula/services/matriculaService";

describe("matriculaService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createEstudiante should call POST /estudiantes", async () => {
    const payload = { nombre: "JUAN", ci: "123" };
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await matriculaService.createEstudiante(payload as any);
    expect(apiClient.post).toHaveBeenCalledWith("/estudiantes", payload);
    expect(result).toEqual(mockResp.data);
  });

  it("addContacto should call POST /estudiantes/:id/contactos", async () => {
    const payload = {
      nombreCompleto: "MARIA",
      relacion: "MADRE",
      telefono: "71234567",
    };
    const mockResp = { data: { success: true, data: { id: "c-1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await matriculaService.addContacto("est-1", payload as any);
    expect(apiClient.post).toHaveBeenCalledWith(
      "/estudiantes/est-1/contactos",
      payload,
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getContactos should call GET /estudiantes/:id/contactos", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getContactos("est-1");
    expect(apiClient.get).toHaveBeenCalledWith("/estudiantes/est-1/contactos");
    expect(result).toEqual(mockResp.data);
  });

  it("deleteContacto should call DELETE /estudiantes/:estId/contactos/:contId", async () => {
    const mockResp = { data: { success: true, data: { deleted: true } } };
    (apiClient.delete as any).mockResolvedValue(mockResp);
    const result = await matriculaService.deleteContacto("est-1", "c-1");
    expect(apiClient.delete).toHaveBeenCalledWith(
      "/estudiantes/est-1/contactos/c-1",
    );
    expect(result).toEqual(mockResp.data);
  });

  it("createMatricula should call POST /matriculas", async () => {
    const payload = {
      estudianteId: "est-1",
      paraleloId: "par-1",
      tipoPago: "CONTADO",
    };
    const mockResp = { data: { success: true, data: { id: "m-1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await matriculaService.createMatricula(payload as any);
    expect(apiClient.post).toHaveBeenCalledWith("/matriculas", payload);
    expect(result).toEqual(mockResp.data);
  });

  it("createMatriculaWithFile should call POST /matriculas with FormData", async () => {
    const formData = new FormData();
    const mockResp = { data: { success: true, data: { id: "m-1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await matriculaService.createMatriculaWithFile(formData);
    expect(apiClient.post).toHaveBeenCalledWith(
      "/matriculas",
      formData,
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("checkCiExists should call GET /estudiantes/check-ci/:ci", async () => {
    const mockResp = { data: { exists: false } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.checkCiExists("12345678");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/estudiantes/check-ci/12345678",
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getMatricula should call GET /matriculas/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "m-1" } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getMatricula("m-1");
    expect(apiClient.get).toHaveBeenCalledWith("/matriculas/m-1");
    expect(result).toEqual(mockResp.data);
  });

  it("updateMatricula should call PATCH /matriculas/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "m-1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await matriculaService.updateMatricula("m-1", {
      tipoPago: "MENSUAL",
    });
    expect(apiClient.patch).toHaveBeenCalledWith("/matriculas/m-1", {
      tipoPago: "MENSUAL",
    });
    expect(result).toEqual(mockResp.data);
  });

  it("getHorario should call GET /matriculas/:id/horario", async () => {
    const mockResp = { data: { success: true, data: { horarios: [] } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getHorario("m-1");
    expect(apiClient.get).toHaveBeenCalledWith("/matriculas/m-1/horario");
    expect(result).toEqual(mockResp.data);
  });

  it("getProgramas should call GET /programas", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getProgramas();
    expect(apiClient.get).toHaveBeenCalledWith(
      "/programas",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getCursos should call GET /cursos", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getCursos();
    expect(apiClient.get).toHaveBeenCalledWith("/cursos", expect.any(Object));
    expect(result).toEqual(mockResp.data);
  });

  it("getPeriodoActual should call GET /periodos-academicos/actual", async () => {
    const mockResp = { data: { success: true, data: { id: "per-1" } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getPeriodoActual();
    expect(apiClient.get).toHaveBeenCalledWith("/periodos-academicos/actual");
    expect(result).toEqual(mockResp.data);
  });

  it("getParalelosByCurso should call GET /cursos/:id", async () => {
    const mockResp = {
      data: { success: true, data: { paralelos: [{ id: "p-1" }] } },
    };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await matriculaService.getParalelosByCurso("curso-1");
    expect(apiClient.get).toHaveBeenCalledWith("/cursos/curso-1");
    expect(result.data).toEqual([{ id: "p-1" }]);
  });
});
