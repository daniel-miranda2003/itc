import { db } from "@/config/db";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";
import { MailService } from "@/modules/mail/mail.service";
import type { LoginDto, CambiarPasswordDto, SetupInicialDto, ForgotPasswordCheckEmailDto } from "@/modules/auth/auth.dto";

const MFA_CODE_EXPIRY = 10 * 60 * 1000;
const MFA_MAX_ATTEMPTS = 5;
const TEMP_TOKEN_EXPIRY = "15m";

function generarCodigoMfa(): string {
  return crypto.randomInt(100000, 999999).toString();
}

function firmarTokenTemporal(payload: Record<string, unknown>): string {
  return jwt.sign(payload, env.TEMP_TOKEN_SECRET as Secret, { expiresIn: TEMP_TOKEN_EXPIRY } as SignOptions);
}

function obtenerUsuarioOPorCorreo(correo: string) {
  return db.usuarios.findUnique({
    where: { correo },
    include: {
      roles: {
        include: {
          permisos: {
            where: { estado: true },
            select: { nombre: true, modulo: true },
          },
        },
      },
    },
  });
}

function obtenerDocenteOPorCorreo(correo: string) {
  return db.docentes.findUnique({ where: { correo } });
}

function esDocente(usuario: { dosFactorHabilitado?: boolean; contrasenaCambiadaEn?: Date | null }): boolean {
  return "contrasenaCambiadaEn" in usuario;
}

export class AuthService {
  static async login(data: LoginDto, ip?: string, agenteUsuario?: string) {
    const usuario = await obtenerUsuarioOPorCorreo(data.correo);
    if (usuario) {
      if (!usuario.estado) throw new Error("Credenciales incorrectas");
      if (!usuario.roles || !usuario.roles.estado) {
        throw new Error("El rol asignado está inactivo");
      }
      const isMatch = await bcrypt.compare(data.contrasena, usuario.contrasena);
      if (!isMatch) throw new Error("Credenciales incorrectas");

      if (usuario.dosFactorHabilitado) {
        await this.generarYEnviarCodigo(usuario.id, "USUARIO", usuario.correo, usuario.nombreUsuario);
        const tokenTemporal = firmarTokenTemporal({ id: usuario.id, tipo: "USUARIO", paso: "mfa" });
        return { requiereMfa: true, tokenTemporal, usuario: { correo: usuario.correo } };
      }

      if (!usuario.contrasenaCambiadaEn) {
        const tokenTemporal = firmarTokenTemporal({ id: usuario.id, tipo: "USUARIO", paso: "setup" });
        return { requiereSetup: true, tokenTemporal, usuario: { correo: usuario.correo, nombreUsuario: usuario.nombreUsuario } };
      }

      const sesion = await db.sesiones_login.create({
        data: { usuarioId: usuario.id, ip, agenteUsuario, iniciadaEn: new Date(), actualizadoEn: new Date() },
      });

      const token = jwt.sign(
        { id: usuario.id, tipo: "usuario", rol: usuario.roles?.nombre, sid: sesion.id },
        env.JWT_SECRET as Secret,
        { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
      );

      return {
        usuario: {
          id: usuario.id, correo: usuario.correo, nombreUsuario: usuario.nombreUsuario,
          rol: usuario.roles, tipo: "usuario" as const, imagen: usuario.imagen,
        },
        token,
      };
    }

    const docente = await obtenerDocenteOPorCorreo(data.correo);
    if (!docente) throw new Error("Credenciales incorrectas");
    if (!docente.estado) throw new Error("Credenciales incorrectas");

    const isMatch = await bcrypt.compare(data.contrasena, docente.contrasena || "");
    if (!isMatch) throw new Error("Credenciales incorrectas");

    const nombreUsuario = `${docente.nombre} ${docente.apellido}`;

    if (docente.dosFactorHabilitado) {
      await this.generarYEnviarCodigo(docente.id, "DOCENTE", docente.correo!, nombreUsuario);
      const tokenTemporal = firmarTokenTemporal({ id: docente.id, tipo: "DOCENTE", paso: "mfa" });
      return { requiereMfa: true, tokenTemporal, usuario: { correo: docente.correo } };
    }

    if (!docente.contrasenaCambiadaEn) {
      const tokenTemporal = firmarTokenTemporal({ id: docente.id, tipo: "DOCENTE", paso: "setup" });
      return { requiereSetup: true, tokenTemporal, usuario: { correo: docente.correo, nombreUsuario } };
    }

    const token = jwt.sign(
      { id: docente.id, tipo: "docente", rol: "DOCENTE" },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );

    return {
      usuario: {
        id: docente.id, correo: docente.correo, nombreUsuario,
        rol: { nombre: "DOCENTE" }, tipo: "docente" as const,
        nombre: docente.nombre, apellido: docente.apellido, imagen: null,
      },
      token,
    };
  }

  static async verificarMfa(tokenTemporal: string, codigo: string, ip?: string, agenteUsuario?: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token de verificación inválido o expirado");
    }

    if (payload.paso !== "mfa") throw new Error("Token inválido para esta operación");

    const ahora = new Date();
    const codigos = await db.mfa_codigos.findMany({
      where: {
        usuarioId: payload.id,
        tipoUsuario: payload.tipo,
        usado: false,
        expiraEn: { gt: ahora },
      },
      orderBy: { creadoEn: "desc" },
      take: 1,
    });

    if (codigos.length === 0) throw new Error("No hay un código válido pendiente. Solicita uno nuevo.");

    const registro = codigos[0];
    if (registro.intentosFallidos >= MFA_MAX_ATTEMPTS) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });
      throw new Error("Demasiados intentos fallidos. Solicita un nuevo código.");
    }

    const codigoValido = await bcrypt.compare(codigo, registro.codigoHash);
    if (!codigoValido) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { intentosFallidos: { increment: 1 } } });
      throw new Error("Código incorrecto");
    }

    await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });

    await db.mfa_codigos.updateMany({
      where: { usuarioId: payload.id, tipoUsuario: payload.tipo, usado: false },
      data: { usado: true },
    });

    if (payload.tipo === "DOCENTE") {
      const docente = await db.docentes.findUnique({ where: { id: payload.id } });
      if (!docente) throw new Error("Docente no encontrado");

      const token = jwt.sign(
        { id: payload.id, tipo: "docente", rol: "DOCENTE" },
        env.JWT_SECRET as Secret,
        { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
      );

      return {
        usuario: {
          id: docente.id, correo: docente.correo,
          nombreUsuario: `${docente.nombre} ${docente.apellido}`,
          rol: { nombre: "DOCENTE" }, tipo: "docente" as const,
          nombre: docente.nombre, apellido: docente.apellido, imagen: null,
        },
        token,
      };
    }

    const sesion = await db.sesiones_login.create({
      data: {
        usuarioId: payload.id,
        ip,
        agenteUsuario,
        iniciadaEn: new Date(),
        actualizadoEn: new Date(),
      },
    });

    const usuario = await db.usuarios.findUnique({
      where: { id: payload.id },
      include: {
      roles: {
        include: {
          permisos: {
            where: { estado: true },
            select: { nombre: true, modulo: true },
          },
        },
      },
    },
    });
    if (!usuario) throw new Error("Usuario no encontrado");

    const token = jwt.sign(
      { id: payload.id, tipo: "usuario", rol: usuario.roles?.nombre, sid: sesion.id },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );

    return {
      usuario: {
        id: usuario.id, correo: usuario.correo, nombreUsuario: usuario.nombreUsuario,
        rol: usuario.roles, tipo: "usuario" as const, imagen: usuario.imagen,
      },
      token,
    };
  }

  static async reenviarCodigo(tokenTemporal: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token de verificación inválido o expirado");
    }

    if (payload.paso !== "mfa") throw new Error("Token inválido para esta operación");

    if (payload.tipo === "DOCENTE") {
      const docente = await db.docentes.findUnique({ where: { id: payload.id } });
      if (!docente || !docente.correo) throw new Error("Docente no encontrado");
      const nombreUsuario = `${docente.nombre} ${docente.apellido}`;
      await this.generarYEnviarCodigo(payload.id, "DOCENTE", docente.correo, nombreUsuario);
    } else {
      const usuario = await db.usuarios.findUnique({ where: { id: payload.id } });
      if (!usuario) throw new Error("Usuario no encontrado");
      await this.generarYEnviarCodigo(payload.id, "USUARIO", usuario.correo, usuario.nombreUsuario);
    }

    return { message: "Código reenviado" };
  }

  static async activarMfa(usuarioId: string, tipo: string, codigo: string) {
    const ahora = new Date();
    const codigos = await db.mfa_codigos.findMany({
      where: {
        usuarioId,
        tipoUsuario: tipo === "docente" ? "DOCENTE" : "USUARIO",
        usado: false,
        expiraEn: { gt: ahora },
      },
      orderBy: { creadoEn: "desc" },
      take: 1,
    });

    if (codigos.length === 0) throw new Error("No hay un código válido pendiente");

    const registro = codigos[0];
    if (registro.intentosFallidos >= MFA_MAX_ATTEMPTS) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });
      throw new Error("Demasiados intentos fallidos. Solicita un nuevo código.");
    }

    const codigoValido = await bcrypt.compare(codigo, registro.codigoHash);
    if (!codigoValido) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { intentosFallidos: { increment: 1 } } });
      throw new Error("Código incorrecto");
    }

    await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });

    if (tipo === "docente") {
      await db.docentes.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: true, dosFactorMetodo: "CORREO" } });
    } else {
      await db.usuarios.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: true, dosFactorMetodo: "CORREO" } });
    }

    return { message: "MFA activado exitosamente" };
  }

  static async toggleMfa(usuarioId: string, tipo: string, contrasenaActual: string) {
    const usuario = tipo === "docente"
      ? await db.docentes.findUnique({ where: { id: usuarioId } })
      : await db.usuarios.findUnique({ where: { id: usuarioId } });

    if (!usuario) throw new Error("Usuario no encontrado");

    const contrasenaValida = await bcrypt.compare(contrasenaActual, (usuario as any).contrasena);
    if (!contrasenaValida) throw new Error("Contraseña incorrecta");

    const habilitado = tipo === "docente"
      ? (usuario as any).dosFactorHabilitado
      : (usuario as any).dosFactorHabilitado;

    if (habilitado) {
      if (tipo === "docente") {
        await db.docentes.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: false, dosFactorMetodo: null } });
      } else {
        await db.usuarios.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: false, dosFactorMetodo: null } });
      }
      return { message: "MFA desactivado exitosamente" };
    }

    if (tipo === "docente") {
      await db.docentes.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: true, dosFactorMetodo: "CORREO" } });
    } else {
      await db.usuarios.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: true, dosFactorMetodo: "CORREO" } });
    }

    return { message: "MFA activado exitosamente" };
  }

  static async desactivarMfa(usuarioId: string, tipo: string, contrasenaActual?: string) {
    const usuario = tipo === "docente"
      ? await db.docentes.findUnique({ where: { id: usuarioId } })
      : await db.usuarios.findUnique({ where: { id: usuarioId } });

    if (!usuario) throw new Error("Usuario no encontrado");

    if (contrasenaActual) {
      const valida = await bcrypt.compare(contrasenaActual, (usuario as any).contrasena);
      if (!valida) throw new Error("Contraseña incorrecta");
    }

    if (tipo === "docente") {
      await db.docentes.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: false, dosFactorMetodo: null } });
    } else {
      await db.usuarios.update({ where: { id: usuarioId }, data: { dosFactorHabilitado: false, dosFactorMetodo: null } });
    }
    return { message: "MFA desactivado exitosamente" };
  }

  static async obtenerEstadoMfa(usuarioId: string, tipo: string) {
    if (tipo === "docente") {
      const docente = await db.docentes.findUnique({ where: { id: usuarioId }, select: { dosFactorHabilitado: true, dosFactorMetodo: true, correo: true } });
      if (!docente) throw new Error("Docente no encontrado");
      return { habilitado: docente.dosFactorHabilitado, metodo: docente.dosFactorMetodo, correo: docente.correo };
    }
    const usuario = await db.usuarios.findUnique({ where: { id: usuarioId }, select: { dosFactorHabilitado: true, dosFactorMetodo: true, correo: true } });
    if (!usuario) throw new Error("Usuario no encontrado");
    return { habilitado: usuario.dosFactorHabilitado, metodo: usuario.dosFactorMetodo, correo: usuario.correo };
  }

  static async enviarCodigoActivacionMfa(usuarioId: string, tipo: string) {
    let correo: string;
    let nombre: string;

    if (tipo === "docente") {
      const docente = await db.docentes.findUnique({ where: { id: usuarioId } });
      if (!docente || !docente.correo) throw new Error("Docente no encontrado");
      correo = docente.correo;
      nombre = `${docente.nombre} ${docente.apellido}`;
    } else {
      const usuario = await db.usuarios.findUnique({ where: { id: usuarioId } });
      if (!usuario) throw new Error("Usuario no encontrado");
      correo = usuario.correo;
      nombre = usuario.nombreUsuario;
    }

    await this.generarYEnviarCodigo(usuarioId, tipo === "docente" ? "DOCENTE" : "USUARIO", correo, nombre);
    return { message: "Código enviado al correo" };
  }

  static async cambiarPassword(usuarioId: string, tipo: string, data: CambiarPasswordDto) {
    if (tipo === "docente") {
      const docente = await db.docentes.findUnique({ where: { id: usuarioId } });
      if (!docente) throw new Error("Docente no encontrado");
      const valida = await bcrypt.compare(data.contrasenaActual, docente.contrasena || "");
      if (!valida) throw new Error("La contraseña actual es incorrecta");
      const hash = await bcrypt.hash(data.contrasenaNueva, env.BCRYPT_SALT_ROUNDS);
      await db.docentes.update({ where: { id: usuarioId }, data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() } });
    } else {
      const usuario = await db.usuarios.findUnique({ where: { id: usuarioId } });
      if (!usuario) throw new Error("Usuario no encontrado");
      const valida = await bcrypt.compare(data.contrasenaActual, usuario.contrasena);
      if (!valida) throw new Error("La contraseña actual es incorrecta");
      const hash = await bcrypt.hash(data.contrasenaNueva, env.BCRYPT_SALT_ROUNDS);
      await db.usuarios.update({ where: { id: usuarioId }, data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() } });
    }
    return { message: "Contraseña actualizada exitosamente" };
  }

  static async completarSetup(tokenTemporal: string, data: SetupInicialDto, ip?: string, agenteUsuario?: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token de configuración inválido o expirado");
    }

    if (payload.paso !== "setup") throw new Error("Token inválido para esta operación");

    const tipo = payload.tipo === "DOCENTE" ? "docente" : "usuario";

    if (data.contrasenaNueva) {
      const hash = await bcrypt.hash(data.contrasenaNueva, env.BCRYPT_SALT_ROUNDS);
      if (tipo === "docente") {
        await db.docentes.update({ where: { id: payload.id }, data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() } });
      } else {
        await db.usuarios.update({ where: { id: payload.id }, data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() } });
      }
    } else {
      const ahora = new Date();
      if (tipo === "docente") {
        const docente = await db.docentes.findUnique({ where: { id: payload.id } });
        if (docente && !docente.contrasenaCambiadaEn) {
          await db.docentes.update({ where: { id: payload.id }, data: { contrasenaCambiadaEn: ahora, actualizadoEn: ahora } });
        }
      } else {
        const usuario = await db.usuarios.findUnique({ where: { id: payload.id } });
        if (usuario && !usuario.contrasenaCambiadaEn) {
          await db.usuarios.update({ where: { id: payload.id }, data: { contrasenaCambiadaEn: ahora, actualizadoEn: ahora } });
        }
      }
    }

    if (data.activarMfa) {
      if (tipo === "docente") {
        const docente = await db.docentes.findUnique({ where: { id: payload.id } });
        if (docente?.correo) {
          const nombreUsuario = `${docente.nombre} ${docente.apellido}`;
          await this.generarYEnviarCodigo(payload.id, "DOCENTE", docente.correo, nombreUsuario);
          const mfaToken = firmarTokenTemporal({ id: payload.id, tipo: payload.tipo, paso: "mfa" });
          return { requiereMfa: true, tokenTemporal: mfaToken, message: "Te hemos enviado un código al correo para activar MFA" };
        }
      } else {
        const usuario = await db.usuarios.findUnique({ where: { id: payload.id } });
        if (usuario) {
          await this.generarYEnviarCodigo(payload.id, "USUARIO", usuario.correo, usuario.nombreUsuario);
          const mfaToken = firmarTokenTemporal({ id: payload.id, tipo: payload.tipo, paso: "mfa" });
          return { requiereMfa: true, tokenTemporal: mfaToken, message: "Te hemos enviado un código al correo para activar MFA" };
        }
      }
    }

    if (tipo === "docente") {
      const docente = await db.docentes.findUnique({ where: { id: payload.id } });
      const token = jwt.sign(
        { id: payload.id, tipo: "docente", rol: "DOCENTE" },
        env.JWT_SECRET as Secret,
        { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
      );
      const nombreUsuario = docente ? `${docente.nombre} ${docente.apellido}` : "Docente";
      return {
        usuario: { id: payload.id, correo: docente?.correo, nombreUsuario, rol: { nombre: "DOCENTE" }, tipo: "docente" as const, nombre: docente?.nombre, apellido: docente?.apellido, imagen: null },
        token,
      };
    }

    const sesion = await db.sesiones_login.create({
      data: { usuarioId: payload.id, ip, agenteUsuario, iniciadaEn: new Date(), actualizadoEn: new Date() },
    });

    const usuario = await db.usuarios.findUnique({
      where: { id: payload.id },
      include: {
      roles: {
        include: {
          permisos: {
            where: { estado: true },
            select: { nombre: true, modulo: true },
          },
        },
      },
    },
    });
    const token = jwt.sign(
      { id: payload.id, tipo: "usuario", rol: usuario?.roles?.nombre, sid: sesion.id },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );

    return {
      usuario: {
        id: payload.id, correo: usuario?.correo, nombreUsuario: usuario?.nombreUsuario,
        rol: usuario?.roles, tipo: "usuario" as const, imagen: usuario?.imagen,
      },
      token,
    };
  }

  static async forgotPasswordCheckEmail(data: ForgotPasswordCheckEmailDto) {
    const usuario = await db.usuarios.findUnique({ where: { correo: data.correo }, select: { id: true, correo: true, nombreUsuario: true } });
    if (usuario) {
      const tokenTemporal = firmarTokenTemporal({ id: usuario.id, tipo: "USUARIO", paso: "forgot-password", correo: usuario.correo });
      return { existe: true, tokenTemporal, nombre: usuario.nombreUsuario };
    }

    const docente = await db.docentes.findUnique({ where: { correo: data.correo }, select: { id: true, correo: true, nombre: true, apellido: true } });
    if (docente) {
      const tokenTemporal = firmarTokenTemporal({ id: docente.id, tipo: "DOCENTE", paso: "forgot-password", correo: docente.correo });
      return { existe: true, tokenTemporal, nombre: `${docente.nombre} ${docente.apellido}` };
    }

    return { existe: false };
  }

  static async forgotPasswordSendCode(tokenTemporal: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token inválido o expirado");
    }

    if (payload.paso !== "forgot-password") throw new Error("Token inválido para esta operación");

    let correo: string;
    let nombre: string;

    if (payload.tipo === "DOCENTE") {
      const docente = await db.docentes.findUnique({ where: { id: payload.id } });
      if (!docente || !docente.correo) throw new Error("Docente no encontrado");
      correo = docente.correo;
      nombre = `${docente.nombre} ${docente.apellido}`;
    } else {
      const usuario = await db.usuarios.findUnique({ where: { id: payload.id } });
      if (!usuario) throw new Error("Usuario no encontrado");
      correo = usuario.correo;
      nombre = usuario.nombreUsuario;
    }

    await this.generarYEnviarCodigoRecuperacion(payload.id, payload.tipo, correo, nombre);
    return { message: "Código enviado al correo" };
  }

  static async forgotPasswordVerifyCode(tokenTemporal: string, codigo: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token inválido o expirado");
    }

    if (payload.paso !== "forgot-password") throw new Error("Token inválido para esta operación");

    const ahora = new Date();
    const codigos = await db.mfa_codigos.findMany({
      where: {
        usuarioId: payload.id,
        tipoUsuario: payload.tipo,
        usado: false,
        expiraEn: { gt: ahora },
      },
      orderBy: { creadoEn: "desc" },
      take: 1,
    });

    if (codigos.length === 0) throw new Error("No hay un código válido pendiente. Solicita uno nuevo.");

    const registro = codigos[0];
    if (registro.intentosFallidos >= MFA_MAX_ATTEMPTS) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });
      throw new Error("Demasiados intentos fallidos. Solicita un nuevo código.");
    }

    const codigoValido = await bcrypt.compare(codigo, registro.codigoHash);
    if (!codigoValido) {
      await db.mfa_codigos.update({ where: { id: registro.id }, data: { intentosFallidos: { increment: 1 } } });
      throw new Error("Código incorrecto");
    }

    await db.mfa_codigos.update({ where: { id: registro.id }, data: { usado: true } });
    await db.mfa_codigos.updateMany({
      where: { usuarioId: payload.id, tipoUsuario: payload.tipo, usado: false },
      data: { usado: true },
    });

    const resetToken = firmarTokenTemporal({ id: payload.id, tipo: payload.tipo, paso: "forgot-password-reset", correo: payload.correo });
    return { tokenTemporal: resetToken };
  }

  static async forgotPasswordReset(tokenTemporal: string, contrasenaNueva: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token inválido o expirado");
    }

    if (payload.paso !== "forgot-password-reset") throw new Error("Token inválido para esta operación");

    const hash = await bcrypt.hash(contrasenaNueva, env.BCRYPT_SALT_ROUNDS);

    if (payload.tipo === "DOCENTE") {
      await db.docentes.update({
        where: { id: payload.id },
        data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() },
      });
    } else {
      await db.usuarios.update({
        where: { id: payload.id },
        data: { contrasena: hash, contrasenaCambiadaEn: new Date(), actualizadoEn: new Date() },
      });
    }

    return { message: "Contraseña actualizada exitosamente" };
  }

  static async refresh(userId: string, rol: string, tipo?: string, sid?: string) {
    if (sid) {
      const sesion = await db.sesiones_login.findUnique({
        where: { id: sid },
        select: { finalizadaEn: true },
      });
      if (!sesion || sesion.finalizadaEn) {
        throw new Error("Sesión revocada");
      }
    }

    const token = jwt.sign(
      { id: userId, rol, tipo: tipo || "usuario", sid },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions,
    );
    return { token };
  }

  private static async generarYEnviarCodigo(usuarioId: string, tipoUsuario: string, correo: string, nombreUsuario: string) {
    const codigo = generarCodigoMfa();
    const hash = await bcrypt.hash(codigo, env.BCRYPT_SALT_ROUNDS);

    await db.mfa_codigos.create({
      data: {
        usuarioId,
        tipoUsuario,
        codigoHash: hash,
        expiraEn: new Date(Date.now() + MFA_CODE_EXPIRY),
        usado: false,
        intentosFallidos: 0,
      },
    });

    await MailService.sendMfaCode(correo, codigo, nombreUsuario);
  }

  private static async generarYEnviarCodigoRecuperacion(usuarioId: string, tipoUsuario: string, correo: string, nombre: string) {
    const codigo = generarCodigoMfa();
    const hash = await bcrypt.hash(codigo, env.BCRYPT_SALT_ROUNDS);

    await db.mfa_codigos.create({
      data: {
        usuarioId,
        tipoUsuario,
        codigoHash: hash,
        expiraEn: new Date(Date.now() + MFA_CODE_EXPIRY),
        usado: false,
        intentosFallidos: 0,
      },
    });

    await MailService.sendPasswordResetCode(correo, codigo, nombre);
  }
}
