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
import { estudianteService } from "@/modules/estudiantes/services/estudianteService";

describe("estudianteService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAll should call GET /estudiantes", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await estudianteService.getAll(
      "search",
      "nombre",
      1,
      "true",
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      "/estudiantes",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("getById should call GET /estudiantes/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await estudianteService.getById("1");
    expect(apiClient.get).toHaveBeenCalledWith("/estudiantes/1");
    expect(result).toEqual(mockResp.data);
  });

  it("update should call PATCH /estudiantes/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await estudianteService.update("1", {
      nombre: "NUEVO",
    } as any);
    expect(apiClient.patch).toHaveBeenCalledWith("/estudiantes/1", {
      nombre: "NUEVO",
    });
    expect(result).toEqual(mockResp.data);
  });

  it("updateWithFile should call PATCH with FormData", async () => {
    const formData = new FormData();
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await estudianteService.updateWithFile("1", formData);
    expect(apiClient.patch).toHaveBeenCalledWith(
      "/estudiantes/1",
      formData,
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("delete should call DELETE /estudiantes/:id", async () => {
    const mockResp = { data: { success: true, data: { deleted: true } } };
    (apiClient.delete as any).mockResolvedValue(mockResp);
    const result = await estudianteService.delete("1");
    expect(apiClient.delete).toHaveBeenCalledWith("/estudiantes/1");
    expect(result).toEqual(mockResp.data);
  });

  it("bulkDisable should call PATCH /estudiantes with ids", async () => {
    const mockResp = { data: { success: true, data: { modified: 2 } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await estudianteService.bulkDisable(["1", "2"]);
    expect(apiClient.patch).toHaveBeenCalledWith("/estudiantes", {
      ids: ["1", "2"],
    });
    expect(result).toEqual(mockResp.data);
  });
});
