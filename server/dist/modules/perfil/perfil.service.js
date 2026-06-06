import { PerfilRepository } from "./perfil.repository";
import { DocenteRepository } from "../../modules/docentes/docente.repository";
import bcrypt from "bcryptjs";
import { UAParser } from "ua-parser-js";
import { formatDateTime } from "../../utils/date";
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
    static async updateDocenteProfile(docenteId, data, currentUser) {
        if (data.ci && data.ci !== currentUser.ci) {
            const existing = await DocenteRepository.findByCI(data.ci);
            if (existing)
                throw new Error("Ya existe un docente con esta CI");
        }
        if (data.correo && data.correo !== currentUser.correo) {
            const existing = await DocenteRepository.findByEmail(data.correo);
            if (existing)
                throw new Error("Ya existe un docente con este correo");
        }
        const updateData = { actualizadoEn: new Date() };
        if (data.nombre !== undefined)
            updateData.nombre = data.nombre.toUpperCase();
        if (data.apellido !== undefined)
            updateData.apellido = data.apellido.toUpperCase();
        if (data.segundoApellido !== undefined)
            updateData.segundoApellido = data.segundoApellido?.toUpperCase() || null;
        if (data.ci !== undefined)
            updateData.ci = data.ci;
        if (data.fechaNacimiento !== undefined)
            updateData.fechaNacimiento = data.fechaNacimiento;
        if (data.lugarNacimiento !== undefined)
            updateData.lugarNacimiento = data.lugarNacimiento?.toUpperCase() || null;
        if (data.telefono !== undefined)
            updateData.telefono = data.telefono;
        if (data.genero !== undefined)
            updateData.genero = data.genero;
        if (data.especialidad !== undefined)
            updateData.especialidad = data.especialidad?.toUpperCase() || null;
        if (data.gradoAcademico !== undefined)
            updateData.gradoAcademico = data.gradoAcademico?.toUpperCase() || null;
        if (data.correo !== undefined)
            updateData.correo = data.correo;
        await DocenteRepository.update(docenteId, updateData);
        const fullUser = await DocenteRepository.findById(docenteId);
        return fullUser;
    }
    static async cambiarPasswordDocente(docenteId, data, currentUser) {
        const isMatch = await bcrypt.compare(data.currentPassword, currentUser.contrasena);
        if (!isMatch)
            throw new Error("La contraseña actual es incorrecta");
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(data.newPassword, salt);
        await DocenteRepository.update(docenteId, {
            contrasena: hashed,
            actualizadoEn: new Date(),
        });
        return true;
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
