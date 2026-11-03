import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";
import { MailService } from "@/modules/mail/mail.service";
import { AuthRepository } from "@/modules/estudiante/auth/auth.repository";
import type { MobileLoginDto } from "@/modules/estudiante/auth/auth.dto";

const MFA_CODE_EXPIRY = 10 * 60 * 1000;
const MFA_MAX_ATTEMPTS = 5;
const TEMP_TOKEN_EXPIRY = "15m";
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "30d";

interface RefreshTokenPayload {
  id: string;
  tipo: string;
  tokenVersion: number;
}

function generarCodigoMfa(): string {
  return crypto.randomInt(100000, 999999).toString();
}

function firmarTokenTemporal(payload: Record<string, unknown>): string {
  return jwt.sign(
    payload,
    env.TEMP_TOKEN_SECRET as Secret,
    { expiresIn: TEMP_TOKEN_EXPIRY } as SignOptions,
  );
}

function firmarAccessToken(estudianteId: string): string {
  return jwt.sign(
    { id: estudianteId, tipo: "estudiante" },
    env.JWT_SECRET as Secret,
    { expiresIn: ACCESS_TOKEN_EXPIRY } as SignOptions,
  );
}

function firmarRefreshToken(
  estudianteId: string,
  tokenVersion: number,
): string {
  return jwt.sign(
    { id: estudianteId, tipo: "estudiante", tokenVersion },
    env.JWT_REFRESH_SECRET as Secret,
    { expiresIn: REFRESH_TOKEN_EXPIRY } as SignOptions,
  );
}

function emitirTokens(
  estudianteId: string,
  tokenVersion: number,
): { accessToken: string; refreshToken: string } {
  return {
    accessToken: firmarAccessToken(estudianteId),
    refreshToken: firmarRefreshToken(estudianteId, tokenVersion),
  };
}

export class AuthService {
  static async loginEstudiante(
    data: MobileLoginDto,
    ip?: string,
    agenteUsuario?: string,
  ) {
    const estudiante = await AuthRepository.findFirstEstudiante({
      where: { appUsuario: data.appUsuario },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        segundoApellido: true,
        correo: true,
        imagen: true,
        appUsuario: true,
        appContrasenaHash: true,
        appHabilitada: true,
        estado: true,
        tokenVersion: true,
        dosFactorHabilitado: true,
        dosFactorMetodo: true,
      },
    });

    if (!estudiante) {
      throw new Error("Credenciales incorrectas");
    }

    if (!estudiante.estado) {
      throw new Error("La cuenta está deshabilitada");
    }

    if (!estudiante.appHabilitada) {
      throw new Error("La app no está habilitada para este estudiante");
    }

    if (!estudiante.appContrasenaHash) {
      throw new Error("El estudiante no tiene contraseña configurada");
    }

    const isMatch = await bcrypt.compare(
      data.contrasena,
      estudiante.appContrasenaHash,
    );
    if (!isMatch) {
      throw new Error("Credenciales incorrectas");
    }

    if (estudiante.dosFactorHabilitado) {
      const nombreCompleto = `${estudiante.nombre} ${estudiante.apellido}`;
      await this.generarYEnviarCodigoMfa(
        estudiante.id,
        estudiante.correo!,
        nombreCompleto,
      );
      const tokenTemporal = firmarTokenTemporal({
        id: estudiante.id,
        tipo: "ESTUDIANTE",
        paso: "mfa",
      });
      return {
        requiereMfa: true,
        tokenTemporal,
        usuario: {
          correo: estudiante.correo,
          appUsuario: estudiante.appUsuario,
        },
      };
    }

    return {
      usuario: {
        id: estudiante.id,
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        segundoApellido: estudiante.segundoApellido,
        correo: estudiante.correo,
        appUsuario: estudiante.appUsuario,
        imagen: estudiante.imagen,
        tipo: "estudiante" as const,
      },
      ...emitirTokens(estudiante.id, estudiante.tokenVersion),
    };
  }

  static async verificarMfa(
    tokenTemporal: string,
    codigo: string,
    ip?: string,
    agenteUsuario?: string,
  ) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token de verificación inválido o expirado");
    }

    if (payload.paso !== "mfa")
      throw new Error("Token inválido para esta operación");
    if (payload.tipo !== "ESTUDIANTE")
      throw new Error("Tipo de usuario inválido");

    const ahora = new Date();
    const codigos = await AuthRepository.findManyMfaCodigos({
      where: {
        usuarioId: payload.id,
        tipoUsuario: "ESTUDIANTE",
        usado: false,
        expiraEn: { gt: ahora },
      },
      orderBy: { creadoEn: "desc" },
      take: 1,
    });

    if (codigos.length === 0) {
      throw new Error(
        "No hay un código de verificación pendiente. Solicita uno nuevo.",
      );
    }

    const mfaCode = codigos[0];

    if (mfaCode.intentosFallidos >= MFA_MAX_ATTEMPTS) {
      await AuthRepository.updateMfaCodigo({
        where: { id: mfaCode.id },
        data: { usado: true },
      });
      throw new Error(
        "Demasiados intentos fallidos. Solicita un nuevo código.",
      );
    }

    const isMatch = await bcrypt.compare(codigo, mfaCode.codigoHash);
    if (!isMatch) {
      await AuthRepository.updateMfaCodigo({
        where: { id: mfaCode.id },
        data: { intentosFallidos: { increment: 1 } },
      });
      throw new Error("Código incorrecto");
    }

    await AuthRepository.updateMfaCodigo({
      where: { id: mfaCode.id },
      data: { usado: true },
    });

    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: payload.id },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        segundoApellido: true,
        correo: true,
        imagen: true,
        appUsuario: true,
        tokenVersion: true,
      },
    });

    if (!estudiante) throw new Error("Estudiante no encontrado");

    return {
      usuario: {
        id: estudiante.id,
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        segundoApellido: estudiante.segundoApellido,
        correo: estudiante.correo,
        appUsuario: estudiante.appUsuario,
        imagen: estudiante.imagen,
        tipo: "estudiante" as const,
      },
      ...emitirTokens(estudiante.id, estudiante.tokenVersion),
    };
  }

  static async reenviarCodigoMfa(tokenTemporal: string) {
    let payload: any;
    try {
      payload = jwt.verify(tokenTemporal, env.TEMP_TOKEN_SECRET as Secret);
    } catch {
      throw new Error("Token de verificación inválido o expirado");
    }

    if (payload.paso !== "mfa")
      throw new Error("Token inválido para esta operación");
    if (payload.tipo !== "ESTUDIANTE")
      throw new Error("Tipo de usuario inválido");

    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: payload.id },
      select: { correo: true, nombre: true, apellido: true },
    });

    if (!estudiante || !estudiante.correo) {
      throw new Error("Estudiante no encontrado o sin correo registrado");
    }

    const nombreCompleto = `${estudiante.nombre} ${estudiante.apellido}`;
    await this.generarYEnviarCodigoMfa(
      payload.id,
      estudiante.correo,
      nombreCompleto,
    );

    return { message: "Código reenviado correctamente" };
  }

  private static async generarYEnviarCodigoMfa(
    estudianteId: string,
    correo: string,
    nombreCompleto: string,
  ) {
    const codigo = generarCodigoMfa();
    const hash = await bcrypt.hash(codigo, env.BCRYPT_SALT_ROUNDS);

    await AuthRepository.createMfaCodigo({
      data: {
        usuarioId: estudianteId,
        tipoUsuario: "ESTUDIANTE",
        codigoHash: hash,
        expiraEn: new Date(Date.now() + MFA_CODE_EXPIRY),
        usado: false,
        intentosFallidos: 0,
      },
    });

    await MailService.sendMfaCode(correo, codigo, nombreCompleto);
  }

  static async obtenerEstadoMfa(estudianteId: string) {
    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: estudianteId },
      select: {
        dosFactorHabilitado: true,
        dosFactorMetodo: true,
        correo: true,
      },
    });

    if (!estudiante) throw new Error("Estudiante no encontrado");

    return {
      habilitado: estudiante.dosFactorHabilitado,
      metodo: estudiante.dosFactorMetodo,
      correo: estudiante.correo ? this.ocultarCorreo(estudiante.correo) : null,
    };
  }

  static async enviarCodigoActivacionMfa(estudianteId: string) {
    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: estudianteId },
      select: {
        correo: true,
        nombre: true,
        apellido: true,
        dosFactorHabilitado: true,
      },
    });

    if (!estudiante) throw new Error("Estudiante no encontrado");
    if (!estudiante.correo)
      throw new Error("El estudiante no tiene correo registrado");
    if (estudiante.dosFactorHabilitado)
      throw new Error("El MFA ya está activado");

    const nombreCompleto = `${estudiante.nombre} ${estudiante.apellido}`;
    await this.generarYEnviarCodigoMfa(
      estudianteId,
      estudiante.correo,
      nombreCompleto,
    );

    return { message: "Código enviado al correo electrónico" };
  }

  static async activarMfa(estudianteId: string, codigo: string) {
    const ahora = new Date();
    const codigos = await AuthRepository.findManyMfaCodigos({
      where: {
        usuarioId: estudianteId,
        tipoUsuario: "ESTUDIANTE",
        usado: false,
        expiraEn: { gt: ahora },
      },
      orderBy: { creadoEn: "desc" },
      take: 1,
    });

    if (codigos.length === 0) {
      throw new Error(
        "No hay un código de verificación pendiente. Solicita uno nuevo.",
      );
    }

    const mfaCode = codigos[0];

    if (mfaCode.intentosFallidos >= MFA_MAX_ATTEMPTS) {
      await AuthRepository.updateMfaCodigo({
        where: { id: mfaCode.id },
        data: { usado: true },
      });
      throw new Error(
        "Demasiados intentos fallidos. Solicita un nuevo código.",
      );
    }

    const isMatch = await bcrypt.compare(codigo, mfaCode.codigoHash);
    if (!isMatch) {
      await AuthRepository.updateMfaCodigo({
        where: { id: mfaCode.id },
        data: { intentosFallidos: { increment: 1 } },
      });
      throw new Error("Código incorrecto");
    }

    await AuthRepository.updateMfaCodigo({
      where: { id: mfaCode.id },
      data: { usado: true },
    });

    await AuthRepository.updateEstudiante({
      where: { id: estudianteId },
      data: { dosFactorHabilitado: true, dosFactorMetodo: "CORREO" },
    });

    return { message: "MFA activado correctamente" };
  }

  static async desactivarMfa(estudianteId: string, contrasenaActual: string) {
    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: estudianteId },
      select: { appContrasenaHash: true },
    });

    if (!estudiante || !estudiante.appContrasenaHash) {
      throw new Error("Estudiante no tiene contraseña configurada");
    }

    const isMatch = await bcrypt.compare(
      contrasenaActual,
      estudiante.appContrasenaHash,
    );
    if (!isMatch) {
      throw new Error("La contraseña actual no es correcta");
    }

    await AuthRepository.updateEstudiante({
      where: { id: estudianteId },
      data: { dosFactorHabilitado: false, dosFactorMetodo: null },
    });

    return { message: "MFA desactivado correctamente" };
  }

  static async refresh(refreshToken: string) {
    let payload: RefreshTokenPayload;
    try {
      payload = jwt.verify(
        refreshToken,
        env.JWT_REFRESH_SECRET as Secret,
      ) as RefreshTokenPayload;
    } catch {
      throw new Error("Token inválido o expirado");
    }

    if (
      !payload ||
      typeof payload.id !== "string" ||
      payload.tipo !== "estudiante" ||
      typeof payload.tokenVersion !== "number"
    ) {
      throw new Error("Token inválido");
    }

    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: payload.id },
      select: {
        id: true,
        estado: true,
        appHabilitada: true,
        tokenVersion: true,
      },
    });

    if (!estudiante || !estudiante.estado || !estudiante.appHabilitada) {
      throw new Error("No autorizado");
    }

    if (estudiante.tokenVersion !== payload.tokenVersion) {
      throw new Error("Sesión revocada");
    }

    return emitirTokens(estudiante.id, estudiante.tokenVersion);
  }

  static async getPerfil(estudianteId: string) {
    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: estudianteId },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        segundoApellido: true,
        ci: true,
        correo: true,
        telefono: true,
        genero: true,
        fechaNacimiento: true,
        lugarNacimiento: true,
        imagen: true,
        appUsuario: true,
        dosFactorHabilitado: true,
        dosFactorMetodo: true,
      },
    });

    if (!estudiante) throw new Error("Estudiante no encontrado");

    return {
      id: estudiante.id,
      nombre: estudiante.nombre,
      apellido: estudiante.apellido,
      segundoApellido: estudiante.segundoApellido,
      ci: estudiante.ci,
      correo: estudiante.correo,
      telefono: estudiante.telefono,
      genero: estudiante.genero,
      fechaNacimiento: estudiante.fechaNacimiento?.toISOString() ?? null,
      lugarNacimiento: estudiante.lugarNacimiento,
      imagen: estudiante.imagen,
      appUsuario: estudiante.appUsuario,
      dosFactorHabilitado: estudiante.dosFactorHabilitado,
      dosFactorMetodo: estudiante.dosFactorMetodo,
    };
  }

  static async cambiarContrasena(
    estudianteId: string,
    contrasenaActual: string,
    contrasenaNueva: string,
  ) {
    const estudiante = await AuthRepository.findUniqueEstudiante({
      where: { id: estudianteId },
      select: { appContrasenaHash: true },
    });

    if (!estudiante || !estudiante.appContrasenaHash) {
      throw new Error("Estudiante no tiene contraseña configurada");
    }

    const isMatch = await bcrypt.compare(
      contrasenaActual,
      estudiante.appContrasenaHash,
    );
    if (!isMatch) {
      throw new Error("La contraseña actual no es correcta");
    }

    const nuevoHash = await bcrypt.hash(
      contrasenaNueva,
      env.BCRYPT_SALT_ROUNDS,
    );

    await AuthRepository.updateEstudiante({
      where: { id: estudianteId },
      data: { appContrasenaHash: nuevoHash, tokenVersion: { increment: 1 } },
    });

    return { message: "Contraseña actualizada correctamente" };
  }

  static async recuperarCredenciales(correo: string) {
    const estudiante = await AuthRepository.findFirstEstudiante({
      where: { correo, estado: true },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        correo: true,
        appUsuario: true,
        appContrasenaHash: true,
      },
    });

    if (!estudiante) {
      throw new Error(
        "No se encontró un estudiante activo con ese correo electrónico",
      );
    }

    if (!estudiante.appUsuario) {
      throw new Error(
        "El estudiante no tiene credenciales de app configuradas",
      );
    }

    const nuevaContrasena = crypto.randomBytes(4).toString("hex").toUpperCase();

    const nuevoHash = await bcrypt.hash(
      nuevaContrasena,
      env.BCRYPT_SALT_ROUNDS,
    );

    await AuthRepository.updateEstudiante({
      where: { id: estudiante.id },
      data: { appContrasenaHash: nuevoHash, tokenVersion: { increment: 1 } },
    });

    await MailService.sendRecoverCredentials(
      estudiante.correo!,
      `${estudiante.nombre} ${estudiante.apellido}`,
      estudiante.appUsuario,
      nuevaContrasena,
    );

    return {
      message: "Credenciales enviadas correctamente al correo registrado",
    };
  }

  static async getContactos(estudianteId: string) {
    return AuthRepository.findManyContactos({
      where: { estudianteId },
      select: {
        id: true,
        nombreCompleto: true,
        relacion: true,
        telefono: true,
      },
    });
  }

  private static ocultarCorreo(correo: string): string {
    const [nombre, dominio] = correo.split("@");
    if (!dominio) return correo;
    const oculto = nombre.charAt(0) + "****" + nombre.charAt(nombre.length - 1);
    return `${oculto}@${dominio}`;
  }
}
