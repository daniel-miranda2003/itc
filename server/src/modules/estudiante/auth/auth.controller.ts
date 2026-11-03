import { Request, Response, NextFunction } from "express";
import { AuthService } from "@/modules/estudiante/auth/auth.service";
import {
  mobileLoginDto,
  cambiarContrasenaDto,
  recuperarCredencialesDto,
  verificarMfaDto,
  reenviarCodigoMfaDto,
  toggleMfaDto,
  activarMfaDto,
} from "@/modules/estudiante/auth/auth.dto";
import { ok, badRequest, unauthorized } from "@/utils/response";
import { env } from "@/config/env";

export class AuthController {
  static async loginEstudiante(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = mobileLoginDto.parse(req.body);
      const ip = req.ip || req.socket.remoteAddress;
      const agenteUsuario = req.headers["user-agent"];
      const result = await AuthService.loginEstudiante(data, ip, agenteUsuario);

      if ("requiereMfa" in result) {
        ok(res, result, "Se requiere verificación MFA");
        return;
      }

      res.cookie("jwt_estudiante", result.accessToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });

      ok(
        res,
        {
          ...result.usuario,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          token: result.accessToken,
        },
        "Inicio de sesión exitoso",
      );
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message === "Credenciales incorrectas" ||
        error.message === "La cuenta está deshabilitada" ||
        error.message === "La app no está habilitada para este estudiante" ||
        error.message === "El estudiante no tiene contraseña configurada"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async logoutEstudiante(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      res.clearCookie("jwt_estudiante", {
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

  static async verificarMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = verificarMfaDto.parse(req.body);
      const ip = req.ip || req.socket.remoteAddress;
      const agenteUsuario = req.headers["user-agent"];
      const result = await AuthService.verificarMfa(
        data.tokenTemporal,
        data.codigo,
        ip,
        agenteUsuario,
      );

      res.cookie("jwt_estudiante", result.accessToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });

      ok(
        res,
        {
          ...result.usuario,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          token: result.accessToken,
        },
        "Verificación exitosa",
      );
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message === "Token de verificación inválido o expirado" ||
        error.message === "Token inválido para esta operación" ||
        error.message === "Tipo de usuario inválido" ||
        error.message ===
          "No hay un código de verificación pendiente. Solicita uno nuevo." ||
        error.message ===
          "Demasiados intentos fallidos. Solicita un nuevo código." ||
        error.message === "Código incorrecto" ||
        error.message === "Estudiante no encontrado"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async reenviarCodigoMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = reenviarCodigoMfaDto.parse(req.body);
      const result = await AuthService.reenviarCodigoMfa(data.tokenTemporal);
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message === "Token de verificación inválido o expirado" ||
        error.message === "Token inválido para esta operación" ||
        error.message === "Tipo de usuario inválido" ||
        error.message === "Estudiante no encontrado o sin correo registrado"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async estadoMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const result = await AuthService.obtenerEstadoMfa(estudianteId);
      ok(res, result, "Estado MFA obtenido correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async enviarCodigoActivacionMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const result = await AuthService.enviarCodigoActivacionMfa(estudianteId);
      ok(res, result, result.message);
    } catch (error: any) {
      if (
        error.message === "Estudiante no encontrado" ||
        error.message === "El estudiante no tiene correo registrado" ||
        error.message === "El MFA ya está activado"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async activarMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const data = activarMfaDto.parse(req.body);
      const result = await AuthService.activarMfa(estudianteId, data.codigo);
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message ===
          "No hay un código de verificación pendiente. Solicita uno nuevo." ||
        error.message ===
          "Demasiados intentos fallidos. Solicita un nuevo código." ||
        error.message === "Código incorrecto"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async desactivarMfa(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const data = toggleMfaDto.parse(req.body);
      const result = await AuthService.desactivarMfa(
        estudianteId,
        data.contrasenaActual,
      );
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message === "Estudiante no tiene contraseña configurada" ||
        error.message === "La contraseña actual no es correcta"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async getPerfil(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const perfil = await AuthService.getPerfil(estudianteId);
      ok(res, perfil, "Perfil obtenido correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async getContactos(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const contactos = await AuthService.getContactos(estudianteId);
      ok(res, contactos, "Contactos obtenidos correctamente");
    } catch (error) {
      next(error);
    }
  }

  static async cambiarContrasena(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const estudianteId = (req as any).estudianteId;
      const data = cambiarContrasenaDto.parse(req.body);
      const result = await AuthService.cambiarContrasena(
        estudianteId,
        data.contrasenaActual,
        data.contrasenaNueva,
      );
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Datos inválidos",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message === "Estudiante no tiene contraseña configurada" ||
        error.message === "La contraseña actual no es correcta"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async recuperarCredenciales(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = recuperarCredencialesDto.parse(req.body);
      const result = await AuthService.recuperarCredenciales(data.correo);
      ok(res, result, result.message);
    } catch (error: any) {
      if (error.name === "ZodError") {
        res.status(400).json({
          success: false,
          message: "Correo electrónico inválido",
          errors: error.errors,
        });
        return;
      }
      if (
        error.message ===
          "No se encontró un estudiante activo con ese correo electrónico" ||
        error.message ===
          "El estudiante no tiene credenciales de app configuradas"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async refreshEstudiante(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      const bearerToken =
        authHeader?.startsWith("Bearer ") &&
        authHeader.slice(7).trim().length > 0
          ? authHeader.slice(7).trim()
          : undefined;
      const bodyToken =
        typeof req.body?.refreshToken === "string" &&
        req.body.refreshToken.length > 0
          ? (req.body.refreshToken as string)
          : undefined;
      const cookieToken =
        typeof req.cookies?.jwt_estudiante === "string" &&
        req.cookies.jwt_estudiante.length > 0
          ? (req.cookies.jwt_estudiante as string)
          : undefined;
      const token = bearerToken ?? bodyToken ?? cookieToken;

      if (!token) {
        unauthorized(res, "No autorizado");
        return;
      }

      const result = await AuthService.refresh(token);
      res.cookie("jwt_estudiante", result.accessToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SAME_SITE,
        maxAge: env.COOKIE_MAX_AGE,
        path: "/",
      });
      ok(
        res,
        {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
          token: result.accessToken,
        },
        "Sesión extendida",
      );
    } catch (error: any) {
      if (
        error.message === "No autorizado" ||
        error.message === "Sesión revocada" ||
        error.message === "Token inválido" ||
        error.message === "Token inválido o expirado"
      ) {
        unauthorized(res, error.message);
        return;
      }
      next(error);
    }
  }
}
