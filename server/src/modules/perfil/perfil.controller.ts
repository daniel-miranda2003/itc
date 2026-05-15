import { Request, Response, NextFunction } from "express";
import { ok, badRequest, unauthorized } from "@/utils/response";
import { serializeUsuario } from "@/modules/usuarios/usuario.service";
import { UsuarioRepository } from "@/modules/usuarios/usuario.repository";
import { UAParser } from "ua-parser-js";
import bcrypt from "bcryptjs";
import { formatDateTime } from "@/utils/date";

export class PerfilController {
  static async getProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.user) {
        unauthorized(res);
        return;
      }
      ok(res, serializeUsuario(req.user), "Perfil obtenido");
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user as any;
      if (!user) {
        unauthorized(res);
        return;
      }
      const { nombreUsuario, correo } = req.body;
      if (correo && correo !== user.correo) {
        const existing = await UsuarioRepository.findByEmail(correo);
        if (existing) {
          badRequest(res, "El correo ya está en uso");
          return;
        }
      }
      if (nombreUsuario && nombreUsuario !== user.nombreUsuario) {
        const existing = await UsuarioRepository.findByUsername(nombreUsuario);
        if (existing) {
          badRequest(res, "El nombre de usuario ya está en uso");
          return;
        }
      }
      const updated = await UsuarioRepository.update(user.id, {
        nombreUsuario: nombreUsuario || user.nombreUsuario,
        correo: correo || user.correo,
        actualizadoEn: new Date(),
      });

      const fullUser = await UsuarioRepository.findMany({
        where: { id: updated.id },
        include: { roles: { select: { id: true, nombre: true } } },
      });

      ok(
        res,
        serializeUsuario(fullUser[0]),
        "Perfil actualizado correctamente",
      );
    } catch (error) {
      next(error);
    }
  }

  static async getDevices(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ua = req.headers["user-agent"];
      const parser = new UAParser(ua);
      const result = parser.getResult();

      const dispositivoActual = {
        id: "current",
        navegador: `${result.browser.name || "Desconocido"} ${result.browser.version || ""}`,
        sistemaOperativo: `${result.os.name || "Desconocido"} ${result.os.version || ""}`,
        ip: req.ip || req.socket.remoteAddress || "127.0.0.1",
        actual: true,
        ultimoAcceso: formatDateTime(new Date()),
      };

      ok(res, [dispositivoActual], "Dispositivos obtenidos");
    } catch (error) {
      next(error);
    }
  }

  static async cambiarPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const user = req.user as any;
      if (!user) {
        unauthorized(res);
        return;
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        badRequest(res, "Datos insuficientes");
        return;
      }

      const isMatch = await bcrypt.compare(currentPassword, user.contrasena);
      if (!isMatch) {
        badRequest(res, "La contraseña actual es incorrecta");
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(newPassword, salt);

      await UsuarioRepository.update(user.id, {
        contrasena: hashed,
        actualizadoEn: new Date(),
      });

      ok(res, null, "Contraseña cambiada exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
