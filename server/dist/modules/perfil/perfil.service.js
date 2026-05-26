import { PerfilRepository } from "./perfil.repository";
import bcrypt from "bcryptjs";
import { UAParser } from "ua-parser-js";
import { formatDateTime } from "@/utils/date";
export class PerfilService {
    static async getProfile(userId) {
        const user = await PerfilRepository.findById(userId);
        if (!user)
            throw new Error("Usuario no encontrado");
        return user;
    }
    static async updateProfile(userId, data, currentUser) {
        if (data.correo && data.correo !== currentUser.correo) {
            const existing = await PerfilRepository.findByEmail(data.correo);
            if (existing) {
                throw new Error("El correo ya está en uso");
            }
        }
        if (data.nombreUsuario && data.nombreUsuario !== currentUser.nombreUsuario) {
            const existing = await PerfilRepository.findByUsername(data.nombreUsuario);
            if (existing) {
                throw new Error("El nombre de usuario ya está en uso");
            }
        }
        await PerfilRepository.update(userId, {
            nombreUsuario: data.nombreUsuario || currentUser.nombreUsuario,
            correo: data.correo || currentUser.correo,
            actualizadoEn: new Date(),
        });
        const fullUser = await PerfilRepository.findById(userId);
        return fullUser;
    }
    static async getDevices(userAgent, ip) {
        const parser = new UAParser(userAgent);
        const result = parser.getResult();
        const dispositivoActual = {
            id: "current",
            navegador: `${result.browser.name || "Desconocido"} ${result.browser.version || ""}`,
            sistemaOperativo: `${result.os.name || "Desconocido"} ${result.os.version || ""}`,
            ip: ip || "127.0.0.1",
            actual: true,
            ultimoAcceso: formatDateTime(new Date()),
        };
        return [dispositivoActual];
    }
    static async cambiarPassword(userId, data, currentUser) {
        const isMatch = await bcrypt.compare(data.currentPassword, currentUser.contrasena);
        if (!isMatch) {
            throw new Error("La contraseña actual es incorrecta");
        }
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(data.newPassword, salt);
        await PerfilRepository.update(userId, {
            contrasena: hashed,
            actualizadoEn: new Date(),
        });
        return true;
    }
    static async getImage(userId) {
        const fullUser = await PerfilRepository.findById(userId);
        return fullUser?.imagen || null;
    }
    static async updateImage(userId, imagePath) {
        await PerfilRepository.update(userId, {
            imagen: imagePath,
            actualizadoEn: new Date(),
        });
        const fullUser = await PerfilRepository.findById(userId);
        return fullUser;
    }
}
