import { AuthService } from "../../modules/auth/auth.service";
import { loginDto } from "../../modules/auth/auth.dto";
import { ok, badRequest } from "../../utils/response";
import { env } from "../../config/env";
import jwt from "jsonwebtoken";
import { serializeAuthUser } from "../../modules/auth/auth.serializer";
export class AuthController {
    static async login(req, res, next) {
        try {
            const data = loginDto.parse(req.body);
            const ip = req.ip || req.socket.remoteAddress;
            const agenteUsuario = req.headers["user-agent"];
            const result = await AuthService.login(data, ip, agenteUsuario);
            res.cookie("jwt", result.token, {
                httpOnly: true,
                secure: env.COOKIE_SECURE,
                sameSite: env.COOKIE_SAME_SITE,
                maxAge: env.COOKIE_MAX_AGE,
                path: "/",
            });
            ok(res, serializeAuthUser(result.usuario), "Inicio de sesión exitoso");
        }
        catch (error) {
            if (error.message === "Credenciales incorrectas" ||
                error.message === "Usuario inactivo") {
                badRequest(res, error.message);
            }
            else {
                next(error);
            }
        }
    }
    static async logout(req, res, next) {
        try {
            res.clearCookie("jwt");
            ok(res, null, "Sesión cerrada exitosamente");
        }
        catch (error) {
            next(error);
        }
    }
    static async profile(req, res, next) {
        try {
            if (!req.user) {
                badRequest(res, "No autorizado");
                return;
            }
            ok(res, serializeAuthUser(req.user), "Perfil obtenido");
        }
        catch (error) {
            next(error);
        }
    }
    static async refresh(req, res, next) {
        try {
            const token = req.cookies.jwt;
            if (!token) {
                badRequest(res, "No autorizado");
                return;
            }
            let decoded;
            try {
                decoded = jwt.verify(token, env.JWT_SECRET, {
                    ignoreExpiration: true,
                });
            }
            catch {
                badRequest(res, "Token inválido");
                return;
            }
            if (!decoded || !decoded.id) {
                badRequest(res, "Token inválido");
                return;
            }
            const result = await AuthService.refresh(decoded.id, decoded.rol, decoded.tipo);
            res.cookie("jwt", result.token, {
                httpOnly: true,
                secure: env.COOKIE_SECURE,
                sameSite: env.COOKIE_SAME_SITE,
                maxAge: env.COOKIE_MAX_AGE,
                path: "/",
            });
            ok(res, null, "Sesión extendida");
        }
        catch (error) {
            next(error);
        }
    }
}
