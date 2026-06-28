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
import { docenteService } from "@/modules/docentes/services/docenteService";

describe("docenteService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAll should call GET /docentes", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await docenteService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith("/docentes", expect.any(Object));
    expect(result).toEqual(mockResp.data);
  });

  it("getById should call GET /docentes/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await docenteService.getById("1");
    expect(apiClient.get).toHaveBeenCalledWith("/docentes/1");
    expect(result).toEqual(mockResp.data);
  });

  it("create should call POST /docentes", async () => {
    const payload = { ci: "123", nombre: "JUAN", apellido: "PEREZ" };
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await docenteService.create(payload as any);
    expect(apiClient.post).toHaveBeenCalledWith("/docentes", payload);
    expect(result).toEqual(mockResp.data);
  });

  it("update should call PATCH /docentes/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await docenteService.update("1", { nombre: "NUEVO" } as any);
    expect(apiClient.patch).toHaveBeenCalledWith("/docentes/1", {
      nombre: "NUEVO",
    });
    expect(result).toEqual(mockResp.data);
  });

  it("delete should call DELETE /docentes/:id", async () => {
    const mockResp = { data: { success: true, data: { deleted: true } } };
    (apiClient.delete as any).mockResolvedValue(mockResp);
    const result = await docenteService.delete("1");
    expect(apiClient.delete).toHaveBeenCalledWith("/docentes/1");
    expect(result).toEqual(mockResp.data);
  });

  it("bulkDisable should call PATCH /docentes with ids", async () => {
    const mockResp = { data: { success: true, data: { modified: 2 } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await docenteService.bulkDisable(["1", "2"]);
    expect(apiClient.patch).toHaveBeenCalledWith("/docentes", {
      ids: ["1", "2"],
    });
    expect(result).toEqual(mockResp.data);
  });

  it("getDetalle should call GET /docentes/detalle/:id", async () => {
    const mockResp = { data: { success: true, data: {} } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await docenteService.getDetalle("1");
    expect(apiClient.get).toHaveBeenCalledWith("/docentes/detalle/1");
    expect(result).toEqual(mockResp.data);
  });
});
