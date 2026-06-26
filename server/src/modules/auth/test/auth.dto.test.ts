import {
  loginDto,
  verificarMfaDto,
  activarMfaDto,
  cambiarPasswordDto,
  setupInicialDto,
  toggleMfaDto,
  desactivarMfaDto,
  reenviarCodigoDto,
} from "@/modules/auth/auth.dto";

describe("Auth DTO Validation", () => {
  describe("loginDto", () => {
    it("should accept valid login data", () => {
      const result = loginDto.parse({
        correo: "test@example.com",
        contrasena: "password123",
      });
      expect(result.correo).toBe("test@example.com");
      expect(result.contrasena).toBe("password123");
    });

    it("should reject invalid email", () => {
      expect(() =>
        loginDto.parse({ correo: "invalid-email", contrasena: "password123" })
      ).toThrow();
    });

    it("should reject empty password", () => {
      expect(() =>
        loginDto.parse({ correo: "test@example.com", contrasena: "" })
      ).toThrow();
    });
  });

  describe("verificarMfaDto", () => {
    it("should accept valid MFA verification data", () => {
      const result = verificarMfaDto.parse({
        tokenTemporal: "token123",
        codigo: "123456",
      });
      expect(result.tokenTemporal).toBe("token123");
      expect(result.codigo).toBe("123456");
    });

    it("should reject code not 6 digits", () => {
      expect(() =>
        verificarMfaDto.parse({
          tokenTemporal: "token123",
          codigo: "12345",
        })
      ).toThrow();
    });

    it("should reject non-numeric code", () => {
      expect(() =>
        verificarMfaDto.parse({
          tokenTemporal: "token123",
          codigo: "abcdef",
        })
      ).toThrow();
    });

    it("should reject empty token", () => {
      expect(() =>
        verificarMfaDto.parse({
          tokenTemporal: "",
          codigo: "123456",
        })
      ).toThrow();
    });
  });

  describe("activarMfaDto", () => {
    it("should accept valid activation code", () => {
      const result = activarMfaDto.parse({ codigo: "654321" });
      expect(result.codigo).toBe("654321");
    });

    it("should reject invalid code length", () => {
      expect(() => activarMfaDto.parse({ codigo: "12345" })).toThrow();
    });
  });

  describe("cambiarPasswordDto", () => {
    it("should accept valid password change data", () => {
      const result = cambiarPasswordDto.parse({
        contrasenaActual: "oldPass123",
        contrasenaNueva: "NewPass123",
      });
      expect(result.contrasenaActual).toBe("oldPass123");
      expect(result.contrasenaNueva).toBe("NewPass123");
    });

    it("should reject password without uppercase", () => {
      expect(() =>
        cambiarPasswordDto.parse({
          contrasenaActual: "oldPass123",
          contrasenaNueva: "newpass123",
        })
      ).toThrow();
    });

    it("should reject password without number", () => {
      expect(() =>
        cambiarPasswordDto.parse({
          contrasenaActual: "oldPass123",
          contrasenaNueva: "NewPassword",
        })
      ).toThrow();
    });

    it("should reject short password", () => {
      expect(() =>
        cambiarPasswordDto.parse({
          contrasenaActual: "oldPass123",
          contrasenaNueva: "Short1A",
        })
      ).toThrow();
    });

    it("should reject empty current password", () => {
      expect(() =>
        cambiarPasswordDto.parse({
          contrasenaActual: "",
          contrasenaNueva: "NewPass123",
        })
      ).toThrow();
    });
  });

  describe("setupInicialDto", () => {
    it("should accept setup with password and MFA", () => {
      const result = setupInicialDto.parse({
        contrasenaNueva: "SetupPass1",
        activarMfa: true,
      });
      expect(result.contrasenaNueva).toBe("SetupPass1");
      expect(result.activarMfa).toBe(true);
    });

    it("should default activarMfa to false", () => {
      const result = setupInicialDto.parse({});
      expect(result.activarMfa).toBe(false);
    });

    it("should accept setup without password", () => {
      const result = setupInicialDto.parse({ activarMfa: false });
      expect(result.contrasenaNueva).toBeUndefined();
    });

    it("should reject weak password in setup", () => {
      expect(() =>
        setupInicialDto.parse({ contrasenaNueva: "weak" })
      ).toThrow();
    });
  });

  describe("toggleMfaDto", () => {
    it("should accept valid password for toggle", () => {
      const result = toggleMfaDto.parse({ contrasenaActual: "myPassword123" });
      expect(result.contrasenaActual).toBe("myPassword123");
    });

    it("should reject empty password", () => {
      expect(() => toggleMfaDto.parse({ contrasenaActual: "" })).toThrow();
    });
  });

  describe("desactivarMfaDto", () => {
    it("should accept valid password for deactivation", () => {
      const result = desactivarMfaDto.parse({
        contrasenaActual: "myPassword123",
      });
      expect(result.contrasenaActual).toBe("myPassword123");
    });
  });

  describe("reenviarCodigoDto", () => {
    it("should accept valid token for resend", () => {
      const result = reenviarCodigoDto.parse({ tokenTemporal: "token123" });
      expect(result.tokenTemporal).toBe("token123");
    });

    it("should reject empty token", () => {
      expect(() => reenviarCodigoDto.parse({ tokenTemporal: "" })).toThrow();
    });
  });
});
