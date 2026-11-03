import { Request, Response, NextFunction } from "express";
import { AuthService } from "@/modules/auth/auth.service";
import { loginDto, verificarMfaDto, activarMfaDto, cambiarPasswordDto, setupInicialDto, toggleMfaDto, reenviarCodigoDto, desactivarMfaDto, forgotPasswordCheckEmailDto, forgotPasswordSendCodeDto, forgotPasswordVerifyCodeDto, forgotPasswordResetDto } from "@/modules/auth/auth.dto";
import { ok, badRequest } from "@/utils/response";
import { env } from "@/config/env";
import { db } from "@/config/db";
import jwt from "jsonwebtoken";
import { serializeAuthUser } from "@/modules/auth/auth.serializer";

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = loginDto.parse(req.body);
      const ip = req.ip || req.socket.remoteAddress;
      const agenteUsuario = req.headers["user-agent"];
      const result = await AuthService.login(data, ip, agenteUsuario);

      res.locals.auditoriaUsuarioId = result.usuario.id;

      if ("requiereMfa" in result && result.requiereMfa) {
        res.json({
          success: true,
          requiereMfa: true,
          tokenTemporal: result.tokenTemporal,
          data: result.usuario,
        });
        return;
      }

      if ("requiereSetup" in result && result.requiereSetup) {
        res.json({
          success: true,
          requiereSetup: true,
          tokenTemporal: result.tokenTemporal,
          data: result.usuario,
        });
        return;
      }

      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });
      ok(res, serializeAuthUser(result.usuario), "Inicio de sesión exitoso");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message === "Credenciales incorrectas") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.cookies.jwt;
      if (token) {
        try {
          const decoded = jwt.verify(token, env.JWT_SECRET) as any;
          if (decoded?.id) res.locals.auditoriaUsuarioId = decoded.id;
          if (decoded?.sid) {
            await db.sesiones_login.update({
              where: { id: decoded.sid },
              data: { finalizadaEn: new Date(), actualizadoEn: new Date() },
            });
          }
        } catch { }
      }

      res.clearCookie("jwt", {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        path: "/",
      });
      ok(res, null, "Sesión cerrada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async profile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        badRequest(res, "No autorizado");
        return;
      }
      ok(res, serializeAuthUser(req.user), "Perfil obtenido");
    } catch (error) {
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.cookies.jwt;
      if (!token) {
        badRequest(res, "No autorizado");
        return;
      }

      let decoded: any;
      try {
        decoded = jwt.verify(token, env.JWT_SECRET, { ignoreExpiration: true }) as any;
      } catch {
        badRequest(res, "Token inválido");
        return;
      }

      if (!decoded || !decoded.id) {
        badRequest(res, "Token inválido");
        return;
      }

      const result = await AuthService.refresh(decoded.id, decoded.rol, decoded.tipo, decoded.sid);
      res.locals.auditoriaUsuarioId = decoded.id;
      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });
      ok(res, null, "Sesión extendida");
    } catch (error) {
      next(error);
    }
  }

  static async verificarMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = verificarMfaDto.parse(req.body);
      const ip = req.ip || req.socket.remoteAddress;
      const agenteUsuario = req.headers["user-agent"];
      const result = await AuthService.verificarMfa(data.tokenTemporal, data.codigo, ip, agenteUsuario);
      res.locals.auditoriaUsuarioId = result.usuario.id;

      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });
      ok(res, serializeAuthUser(result.usuario), "Verificación exitosa");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Token") || error.message.includes("Código") || error.message.includes("intentos") || error.message.includes("código")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async reenviarCodigo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tokenTemporal } = reenviarCodigoDto.parse(req.body);
      await AuthService.reenviarCodigo(tokenTemporal);
      ok(res, null, "Código reenviado");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Token")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async activarMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const data = activarMfaDto.parse(req.body);
      const result = await AuthService.activarMfa(user.id, user.tipo, data.codigo);
      ok(res, result, "MFA activado exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Código") || error.message.includes("intentos") || error.message.includes("código")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async desactivarMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const { contrasenaActual } = desactivarMfaDto.parse(req.body);
      const result = await AuthService.desactivarMfa(user.id, user.tipo, contrasenaActual);
      ok(res, result, "MFA desactivado exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("incorrecta")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async estadoMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const result = await AuthService.obtenerEstadoMfa(user.id, user.tipo);
      ok(res, result);
    } catch (error) {
      next(error);
    }
  }

  static async toggleMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const data = toggleMfaDto.parse(req.body);
      const result = await AuthService.toggleMfa(user.id, user.tipo, data.contrasenaActual);
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("incorrecta") || error.message.includes("encontrado")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async enviarCodigoActivacionMfa(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const result = await AuthService.enviarCodigoActivacionMfa(user.id, user.tipo);
      ok(res, result, "Código enviado");
    } catch (error: any) {
      if (error.message.includes("encontrado")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async cambiarPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as any;
      const data = cambiarPasswordDto.parse(req.body);
      const result = await AuthService.cambiarPassword(user.id, user.tipo, data);
      ok(res, result, "Contraseña actualizada exitosamente");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Error de validación", errors: error.errors });
        return;
      }
      if (error.message.includes("incorrecta") || error.message.includes("encontrado")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async forgotPasswordCheckEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = forgotPasswordCheckEmailDto.parse(req.body);
      const result = await AuthService.forgotPasswordCheckEmail(data);
      if (!result.existe) {
        ok(res, { existe: false }, "Si el correo está registrado, recibirás un código");
        return;
      }
      ok(res, { existe: true, tokenTemporal: result.tokenTemporal, nombre: result.nombre }, "Correo encontrado");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      next(error);
    }
  }

  static async forgotPasswordSendCode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tokenTemporal } = forgotPasswordSendCodeDto.parse(req.body);
      await AuthService.forgotPasswordSendCode(tokenTemporal);
      ok(res, null, "Código enviado al correo");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Token")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async forgotPasswordVerifyCode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = forgotPasswordVerifyCodeDto.parse(req.body);
      const result = await AuthService.forgotPasswordVerifyCode(data.tokenTemporal, data.codigo);
      ok(res, { tokenTemporal: result.tokenTemporal }, "Código verificado");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Token") || error.message.includes("Código") || error.message.includes("intentos") || error.message.includes("código")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async forgotPasswordReset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = forgotPasswordResetDto.parse(req.body);
      const result = await AuthService.forgotPasswordReset(data.tokenTemporal, data.contrasenaNueva);
      ok(res, null, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Datos inválidos", errors: error.errors });
        return;
      }
      if (error.message.includes("Token")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async completarSetup(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = setupInicialDto.parse(req.body);
      const { tokenTemporal } = req.body;
      if (!tokenTemporal) {
        badRequest(res, "Token requerido");
        return;
      }
      const ip = req.ip || req.socket.remoteAddress;
      const agenteUsuario = req.headers["user-agent"];
      const result = await AuthService.completarSetup(tokenTemporal, { ...data, activarMfa: data.activarMfa }, ip, agenteUsuario);

      if (!("requiereMfa" in result)) res.locals.auditoriaUsuarioId = result.usuario.id;

      if ("requiereMfa" in result && result.requiereMfa) {
        res.json({
          success: true,
          requiereMfa: true,
          tokenTemporal: result.tokenTemporal,
          message: result.message,
        });
        return;
      }

      res.cookie("jwt", result.token, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });
      ok(res, serializeAuthUser(result.usuario), "Configuración completada");
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({ success: false, message: "Error de validación", errors: error.errors });
        return;
      }
      if (error.message.includes("Token")) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }
}
