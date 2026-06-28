import { setActivePinia, createPinia } from "pinia";
import { useAuthStore } from "@/modules/auth/stores/authStore";
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/core/http/axios", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

import { apiClient } from "@/core/http/axios";

describe("AuthStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it("should initialize with default values", () => {
    const store = useAuthStore();
    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(store.isLoading).toBe(false);
    expect(store.sessionInitialized).toBe(false);
    expect(store.mfaPendiente).toBe(false);
    expect(store.setupPendiente).toBe(false);
    expect(store.tokenTemporal).toBeNull();
  });

  it("should set user and mark as authenticated", () => {
    const store = useAuthStore();
    const userData = {
      id: "1",
      correo: "admin@test.com",
      nombreUsuario: "admin",
      permisos: [] as string[],
      rol: { id: "1", nombre: "ADMINISTRADOR" },
      tipo: "usuario" as const,
    };

    store.setUser(userData);

    expect(store.user).toEqual(userData);
    expect(store.isAuthenticated).toBe(true);
  });

  it("should set MFA flow state", () => {
    const store = useAuthStore();

    store.setMfaFlow("temp-token-123", true, false);

    expect(store.mfaPendiente).toBe(true);
    expect(store.setupPendiente).toBe(false);
    expect(store.tokenTemporal).toBe("temp-token-123");
  });

  it("should clear MFA flow state", () => {
    const store = useAuthStore();
    store.setMfaFlow("temp-token", true, true);
    expect(store.mfaPendiente).toBe(true);

    store.clearMfaFlow();

    expect(store.mfaPendiente).toBe(false);
    expect(store.setupPendiente).toBe(false);
    expect(store.tokenTemporal).toBeNull();
  });

  it("should reset state on logout", () => {
    const store = useAuthStore();
    store.setUser({
      id: "1",
      correo: "admin@test.com",
      nombreUsuario: "admin",
      permisos: [],
      rol: { id: "1", nombre: "ADMINISTRADOR" },
      tipo: "usuario",
    });
    store.setMfaFlow("token", true, false);

    store.logout();

    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(store.sessionInitialized).toBe(false);
    expect(store.mfaPendiente).toBe(false);
    expect(store.setupPendiente).toBe(false);
    expect(store.tokenTemporal).toBeNull();
  });

  it("should fetch profile and set user on success", async () => {
    const store = useAuthStore();
    const mockUser = {
      id: "1",
      correo: "admin@test.com",
      nombreUsuario: "admin",
      permisos: [],
      rol: { id: "1", nombre: "ADMINISTRADOR" },
      tipo: "usuario",
    };

    (apiClient.get as any).mockResolvedValue({
      data: { success: true, data: mockUser },
    });

    const result = await store.fetchProfile();

    expect(result).toBe(true);
    expect(store.user).toEqual(mockUser);
    expect(store.isAuthenticated).toBe(true);
  });

  it("should handle fetch profile failure", async () => {
    const store = useAuthStore();

    (apiClient.get as any).mockRejectedValue(new Error("Network error"));

    const result = await store.fetchProfile();

    expect(result).toBe(false);
    expect(store.user).toBeNull();
    expect(store.isAuthenticated).toBe(false);
  });

  it("should not refetch profile while loading", async () => {
    const store = useAuthStore();
    store.isLoading = true;

    const result = await store.fetchProfile();

    expect(result).toBe(false);
    expect(apiClient.get).not.toHaveBeenCalled();
  });

  it("should expose computed properties correctly", () => {
    const store = useAuthStore();

    expect(store.isLoggedIn).toBe(false);
    expect(store.currentUser).toBeNull();

    store.setUser({
      id: "1",
      correo: "admin@test.com",
      nombreUsuario: "admin",
      permisos: [],
      rol: { id: "1", nombre: "ADMINISTRADOR" },
      tipo: "usuario",
    });

    expect(store.isLoggedIn).toBe(true);
    expect(store.currentUser).toEqual(store.user);
  });
});
