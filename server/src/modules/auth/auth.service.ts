import { db } from "@/config/db";
import { LoginDto } from "@/modules/auth/auth.dto";
import bcrypt from "bcryptjs";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";

export class AuthService {
  static async login(data: LoginDto) {
    const usuario = await db.usuarios.findUnique({
      where: { correo: data.correo },
      include: { roles: true },
    });

    if (!usuario) {
      throw new Error("Credenciales incorrectas");
    }

    if (!usuario.estado) {
      throw new Error("Usuario inactivo");
    }

    const isMatch = await bcrypt.compare(data.contrasena, usuario.contrasena);
    if (!isMatch) {
      throw new Error("Credenciales incorrectas");
    }

    const tokenPayload = {
      id: usuario.id,
      rol: usuario.roles?.nombre,
    };

    const token = jwt.sign(
      tokenPayload,
      env.JWT_SECRET as Secret,
      {
        expiresIn: env.JWT_EXPIRES_IN,
      } as SignOptions,
    );

    return {
      usuario: {
        id: usuario.id,
        correo: usuario.correo,
        nombreUsuario: usuario.nombreUsuario,
        rol: usuario.roles?.nombre,
      },
      token,
    };
  }

  static async refresh(userId: string, rol: string) {
    const tokenPayload = {
      id: userId,
      rol: rol,
    };

    const token = jwt.sign(
      tokenPayload,
      env.JWT_SECRET as Secret,
      {
        expiresIn: env.JWT_EXPIRES_IN,
      } as SignOptions,
    );

    return { token };
  }
}
