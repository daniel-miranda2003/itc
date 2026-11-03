import { AuthService } from "@/modules/auth/auth.service";

jest.mock("@/config/db", () => ({
  db: {
    usuarios: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    docentes: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    sesiones_login: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
    mfa_codigos: {
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("@/modules/mail/mail.service", () => ({
  MailService: {
    sendMfaCode: jest.fn(),
  },
}));

jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

jest.mock("@/config/env", () => ({
  env: {
    JWT_SECRET:
      "test-jwt-secret-key-must-be-at-least-64-characters-long-for-security-reasons-here",
    TEMP_TOKEN_SECRET:
      "test-temp-token-secret-must-be-at-least-64-characters-long-for-security-reasons",
    JWT_EXPIRES_IN: "4h",
    BCRYPT_SALT_ROUNDS: 10,
  },
}));

import { db } from "@/config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

describe("AuthService", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("login", () => {
    const loginData = {
      correo: "admin@test.com",
      contrasena: "Admin123",
    };

    it("should throw error for incorrect credentials", async () => {
      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(null);
      (db.docentes.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(AuthService.login(loginData)).rejects.toThrow(
        "Credenciales incorrectas",
      );
    });

    it("should throw error for disabled user", async () => {
      (db.usuarios.findUnique as jest.Mock).mockResolvedValue({
        id: "1",
        correo: "admin@test.com",
        contrasena: "hashed",
        estado: false,
        nombreUsuario: "admin",
      });

      await expect(AuthService.login(loginData)).rejects.toThrow(
        "Credenciales incorrectas",
      );
    });

    it("should return user with token on successful login", async () => {
      const mockUser = {
        id: "user-1",
        correo: "admin@test.com",
        contrasena: "hashed",
        estado: true,
        nombreUsuario: "admin",
        dosFactorHabilitado: false,
        contrasenaCambiadaEn: new Date(),
        roles: {
          id: "role-1",
          nombre: "ADMINISTRADOR",
          estado: true,
          permisos: [{ nombre: "USUARIOS_LEER", modulo: "USUARIOS" }],
        },
        imagen: null,
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (db.sesiones_login.create as jest.Mock).mockResolvedValue({
        id: "session-1",
      });

      const result = await AuthService.login(loginData);

      expect(result).toHaveProperty("token");
      expect(result).toHaveProperty("usuario");
      expect(result.usuario.correo).toBe("admin@test.com");
      expect((result.usuario as any).rol.nombre).toBe("ADMINISTRADOR");
    });

    it("should return requiereMfa when MFA is enabled", async () => {
      const mockUser = {
        id: "user-1",
        correo: "admin@test.com",
        contrasena: "hashed",
        estado: true,
        nombreUsuario: "admin",
        dosFactorHabilitado: true,
        contrasenaCambiadaEn: new Date(),
        roles: { id: "role-1", nombre: "ADMINISTRADOR", estado: true },
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (db.mfa_codigos.create as jest.Mock).mockResolvedValue({ id: "mfa-1" });

      const result = await AuthService.login(loginData);

      expect(result).toHaveProperty("requiereMfa", true);
      expect(result).toHaveProperty("tokenTemporal");
    });

    it("should return requiereSetup when password not changed", async () => {
      const mockUser = {
        id: "user-1",
        correo: "admin@test.com",
        contrasena: "hashed",
        estado: true,
        nombreUsuario: "admin",
        dosFactorHabilitado: false,
        contrasenaCambiadaEn: null,
        roles: { id: "role-1", nombre: "ADMINISTRADOR", estado: true },
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await AuthService.login(loginData);

      expect(result).toHaveProperty("requiereSetup", true);
      expect(result).toHaveProperty("tokenTemporal");
    });
  });

  describe("refresh", () => {
    it("should refresh token for active session", async () => {
      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue({
        id: "session-1",
        finalizadaEn: null,
      });

      const result = await AuthService.refresh(
        "user-1",
        "ADMINISTRADOR",
        "usuario",
        "session-1",
      );

      expect(result).toHaveProperty("token");
    });

    it("should throw error for revoked session", async () => {
      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue({
        id: "session-1",
        finalizadaEn: new Date(),
      });

      await expect(
        AuthService.refresh("user-1", "ADMINISTRADOR", "usuario", "session-1"),
      ).rejects.toThrow("Sesión revocada");
    });

    it("should throw error for non-existent session", async () => {
      (db.sesiones_login.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        AuthService.refresh("user-1", "ADMINISTRADOR", "usuario", "session-1"),
      ).rejects.toThrow("Sesión revocada");
    });
  });

  describe("obtenerEstadoMfa", () => {
    it("should return MFA status for usuario", async () => {
      (db.usuarios.findUnique as jest.Mock).mockResolvedValue({
        id: "user-1",
        dosFactorHabilitado: true,
        dosFactorMetodo: "CORREO",
        correo: "admin@test.com",
      });

      const result = await AuthService.obtenerEstadoMfa("user-1", "usuario");

      expect(result.habilitado).toBe(true);
      expect(result.metodo).toBe("CORREO");
      expect(result.correo).toBe("admin@test.com");
    });

    it("should throw error for non-existent user", async () => {
      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        AuthService.obtenerEstadoMfa("nonexistent", "usuario"),
      ).rejects.toThrow("Usuario no encontrado");
    });
  });

  describe("cambiarPassword", () => {
    it("should change password for usuario", async () => {
      const mockUser = {
        id: "user-1",
        contrasena: "hashedOld",
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedNew");

      const result = await AuthService.cambiarPassword("user-1", "usuario", {
        contrasenaActual: "OldPass123",
        contrasenaNueva: "NewPass123",
      });

      expect(result.message).toBe("Contraseña actualizada exitosamente");
    });

    it("should throw error for incorrect current password", async () => {
      const mockUser = {
        id: "user-1",
        contrasena: "hashedOld",
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        AuthService.cambiarPassword("user-1", "usuario", {
          contrasenaActual: "WrongPass",
          contrasenaNueva: "NewPass123",
        }),
      ).rejects.toThrow("La contraseña actual es incorrecta");
    });

    it("should throw error for non-existent user", async () => {
      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        AuthService.cambiarPassword("nonexistent", "usuario", {
          contrasenaActual: "OldPass123",
          contrasenaNueva: "NewPass123",
        }),
      ).rejects.toThrow("Usuario no encontrado");
    });
  });

  describe("desactivarMfa", () => {
    it("should deactivate MFA with correct password", async () => {
      const mockUser = {
        id: "user-1",
        contrasena: "hashed",
        dosFactorHabilitado: true,
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await AuthService.desactivarMfa(
        "user-1",
        "usuario",
        "MyPass123",
      );

      expect(result.message).toBe("MFA desactivado exitosamente");
    });

    it("should throw error with incorrect password", async () => {
      const mockUser = {
        id: "user-1",
        contrasena: "hashed",
      };

      (db.usuarios.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        AuthService.desactivarMfa("user-1", "usuario", "WrongPass"),
      ).rejects.toThrow("Contraseña incorrecta");
    });
  });
});
