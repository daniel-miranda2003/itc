import { db } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
export class AuthService {
    static async login(data, ip, agenteUsuario) {
        const usuario = await db.usuarios.findUnique({
            where: { correo: data.correo },
            include: {
                roles: {
                    include: {
                        permisos: {
                            select: {
                                nombre: true,
                                modulo: true,
                            },
                        },
                    },
                },
            },
        });
        if (usuario) {
            if (!usuario.estado) {
                throw new Error("Usuario inactivo");
            }
            const isMatch = await bcrypt.compare(data.contrasena, usuario.contrasena);
            if (!isMatch) {
                throw new Error("Credenciales incorrectas");
            }
            const token = jwt.sign({ id: usuario.id, tipo: "usuario", rol: usuario.roles?.nombre }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
            await db.sesiones_login.create({
                data: {
                    usuarioId: usuario.id,
                    ip,
                    agenteUsuario,
                    iniciadaEn: new Date(),
                    actualizadoEn: new Date(),
                },
            });
            return {
                usuario: {
                    id: usuario.id,
                    correo: usuario.correo,
                    nombreUsuario: usuario.nombreUsuario,
                    rol: usuario.roles,
                    tipo: "usuario",
                    imagen: usuario.imagen,
                },
                token,
            };
        }
        const docente = await db.docentes.findUnique({
            where: { correo: data.correo },
        });
        if (!docente) {
            throw new Error("Credenciales incorrectas");
        }
        if (!docente.estado) {
            throw new Error("Usuario inactivo");
        }
        const isMatch = await bcrypt.compare(data.contrasena, docente.contrasena || "");
        if (!isMatch) {
            throw new Error("Credenciales incorrectas");
        }
        const token = jwt.sign({ id: docente.id, tipo: "docente", rol: "DOCENTE" }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
        return {
            usuario: {
                id: docente.id,
                correo: docente.correo,
                nombreUsuario: `${docente.nombre} ${docente.apellido}`,
                rol: { nombre: "DOCENTE" },
                tipo: "docente",
                nombre: docente.nombre,
                apellido: docente.apellido,
                imagen: null,
            },
            token,
        };
    }
    static async refresh(userId, rol, tipo) {
        const token = jwt.sign({ id: userId, rol, tipo: tipo || "usuario" }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
        return { token };
    }
}
