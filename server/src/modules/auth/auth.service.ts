import { db } from "@/config/db";
import { LoginDto } from "@/modules/auth/auth.dto";
import bcrypt from "bcryptjs";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";

export class AuthService {
  static async login(data: LoginDto, ip?: string, agenteUsuario?: string) {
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

      const sesion = await db.sesiones_login.create({
        data: {
          usuarioId: usuario.id,
          ip,
          agenteUsuario,
          iniciadaEn: new Date(),
          actualizadoEn: new Date(),
        },
      });

      const token = jwt.sign(
        {
          id: usuario.id,
          tipo: "usuario",
          rol: usuario.roles?.nombre,
          sid: sesion.id,
        },
        env.JWT_SECRET as Secret,
        { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
      );

      return {
        usuario: {
          id: usuario.id,
          correo: usuario.correo,
          nombreUsuario: usuario.nombreUsuario,
          rol: usuario.roles,
          tipo: "usuario" as const,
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

    const isMatch = await bcrypt.compare(
      data.contrasena,
      docente.contrasena || "",
    );
    if (!isMatch) {
      throw new Error("Credenciales incorrectas");
    }

    const sesion = await db.sesiones_login.create({
      data: {
        usuarioId: docente.id,
        ip,
        agenteUsuario,
        iniciadaEn: new Date(),
        actualizadoEn: new Date(),
      },
    });

    const token = jwt.sign(
      { id: docente.id, tipo: "docente", rol: "DOCENTE", sid: sesion.id },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );

    return {
      usuario: {
        id: docente.id,
        correo: docente.correo,
        nombreUsuario: `${docente.nombre} ${docente.apellido}`,
        rol: { nombre: "DOCENTE" },
        tipo: "docente" as const,
        nombre: docente.nombre,
        apellido: docente.apellido,
        imagen: null,
      },
      token,
    };
  }

  static async refresh(
    userId: string,
    rol: string,
    tipo?: string,
    sid?: string,
  ) {
    const token = jwt.sign(
      { id: userId, rol, tipo: tipo || "usuario", sid },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );

    return { token };
  }
}
