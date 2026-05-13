import { apiClient } from "@/core/http/axios";
import type { LoginResponse } from "../types";

export const authService = {
  login: async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<LoginResponse>("/auth/login", {
        correo: email,
        contrasena: password,
      });
      return response.data.success;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },
  checkAuth: async (): Promise<boolean> => {
    try {
      const response = await apiClient.get("/auth/profile");
      return response.data.success;
    } catch {
      return false;
    }
  },
  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    }
  },
  refreshSession: async (): Promise<boolean> => {
    try {
      const response = await apiClient.post("/auth/refresh");
      return response.data.success;
    } catch {
      return false;
    }
  },
};
