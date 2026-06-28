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
import { periodoAcademicoService } from "@/modules/periodos-academicos/services/periodoAcademicoService";

describe("periodoAcademicoService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAll should call GET /periodos-academicos", async () => {
    const mockResp = { data: { success: true, data: [] } };
    (apiClient.get as any).mockResolvedValue(mockResp);
    const result = await periodoAcademicoService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith(
      "/periodos-academicos",
      expect.any(Object),
    );
    expect(result).toEqual(mockResp.data);
  });

  it("create should call POST /periodos-academicos", async () => {
    const payload = {
      nombre: "GESTION 2026",
      fechaInicio: new Date(),
      fechaFin: new Date(),
    };
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.post as any).mockResolvedValue(mockResp);
    const result = await periodoAcademicoService.create(payload as any);
    expect(apiClient.post).toHaveBeenCalledWith(
      "/periodos-academicos",
      payload,
    );
    expect(result).toEqual(mockResp.data);
  });

  it("update should call PATCH /periodos-academicos/:id", async () => {
    const mockResp = { data: { success: true, data: { id: "1" } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await periodoAcademicoService.update("1", {
      nombre: "NUEVO",
    });
    expect(apiClient.patch).toHaveBeenCalledWith("/periodos-academicos/1", {
      nombre: "NUEVO",
    });
    expect(result).toEqual(mockResp.data);
  });

  it("bulkDisable should call PATCH /periodos-academicos with ids", async () => {
    const mockResp = { data: { success: true, data: { modified: 2 } } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await periodoAcademicoService.bulkDisable(["1", "2"]);
    expect(apiClient.patch).toHaveBeenCalledWith("/periodos-academicos", {
      ids: ["1", "2"],
    });
    expect(result).toEqual(mockResp.data);
  });

  it("setActual should call PATCH /periodos-academicos/:id/establecer-actual", async () => {
    const mockResp = { data: { success: true, data: null } };
    (apiClient.patch as any).mockResolvedValue(mockResp);
    const result = await periodoAcademicoService.setActual("1");
    expect(apiClient.patch).toHaveBeenCalledWith(
      "/periodos-academicos/1/establecer-actual",
    );
    expect(result).toEqual(mockResp.data);
  });
});
