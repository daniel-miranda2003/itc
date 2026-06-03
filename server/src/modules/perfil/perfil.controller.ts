import path from "path";
import fs from "fs";
import { Request, Response, NextFunction } from "express";
import { ok, badRequest, unauthorized } from "@/utils/response";
import { serializeUsuario } from "@/modules/usuarios/usuario.service";
import { serializeAuthUser, isDocente } from "@/modules/auth/auth.serializer";
import { PerfilService } from "./perfil.service";
import { updateProfileDto, updateDocenteProfileDto, cambiarPasswordDto } from "./perfil.dto";
import { uploadProfileImage } from "@/utils/upload";

export class PerfilController {
  static async getProfile(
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
      if (isDocente(user)) {
        ok(res, serializeAuthUser(user), "Perfil obtenido");
        return;
      }
      const fullProfile = await PerfilService.getProfile(user.id);
      ok(res, serializeUsuario(fullProfile), "Perfil obtenido");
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
      if (isDocente(user)) {
        const data = updateDocenteProfileDto.parse(req.body);
        const updated = await PerfilService.updateDocenteProfile(
          user.id,
          data,
          user,
        );
        ok(
          res,
          serializeAuthUser({ ...user, ...updated }),
          "Perfil actualizado correctamente",
        );
        return;
      }
      const data = updateProfileDto.parse(req.body);
      const updatedUser = await PerfilService.updateProfile(
        user.id,
        data,
        user,
      );
      ok(
        res,
        serializeUsuario(updatedUser),
        "Perfil actualizado correctamente",
      );
    } catch (error: any) {
      if (
        error.message === "El correo ya está en uso" ||
        error.message === "El nombre de usuario ya está en uso" ||
        error.message === "Ya existe un docente con esta CI" ||
        error.message === "Ya existe un docente con este correo"
      ) {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async getDevices(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ua = req.headers["user-agent"];
      const ip = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const devices = await PerfilService.getDevices(ua, ip);

      ok(res, devices, "Dispositivos obtenidos");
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
      if (isDocente(user)) {
        const data = cambiarPasswordDto.parse(req.body);
        await PerfilService.cambiarPasswordDocente(user.id, data, user);
        ok(res, null, "Contraseña cambiada exitosamente");
        return;
      }

      const data = cambiarPasswordDto.parse(req.body);
      await PerfilService.cambiarPassword(user.id, data, user);

      ok(res, null, "Contraseña cambiada exitosamente");
    } catch (error: any) {
      if (error.message === "La contraseña actual es incorrecta") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static handleImageUpload(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    uploadProfileImage(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err instanceof Error ? err.message : "Error al subir imagen",
        });
      }
      next();
    });
  }

  static async updateImage(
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
      if (isDocente(user)) {
        badRequest(res, "Los docentes no pueden cambiar su imagen desde aquí");
        return;
      }

      if (!(req as any).file) {
        badRequest(res, "Debe seleccionar una imagen");
        return;
      }

      const file = (req as any).file;
      const relativePath = file.path
        .replace(process.cwd() + path.sep, "")
        .replace(/\\/g, "/");

      const oldImage = await PerfilService.getImage(user.id);

      const updatedUser = await PerfilService.updateImage(
        user.id,
        relativePath,
      );

      if (oldImage) {
        const oldPath = path.join(process.cwd(), oldImage);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      ok(res, serializeUsuario(updatedUser), "Imagen actualizada correctamente");
    } catch (error) {
      next(error);
    }
  }
}
