import nodemailer from "nodemailer";
import { env } from "@/config/env";
import { getWelcomeUserTemplate } from "@/modules/mail/templates/welcomeUser";
import { getMfaCodeTemplate } from "@/modules/mail/templates/mfaCode";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export class MailService {
  static async sendUserPassword(email: string, password: string) {
    const html = getWelcomeUserTemplate(email, password, env.APP_NAME);
    try {
      await transporter.sendMail({
        from: `"${env.APP_NAME}" <${env.SMTP_FROM}>`,
        to: email,
        subject: `Tus credenciales de acceso - ${env.APP_NAME}`,
        html,
      });
      console.log(`Correo enviado a ${email}`);
    } catch (error) {
      console.error("Error enviando correo:", error);
      throw error;
    }
  }

  static async sendMfaCode(email: string, codigo: string, nombreUsuario: string) {
    const html = getMfaCodeTemplate(codigo, nombreUsuario);
    try {
      await transporter.sendMail({
        from: `"${env.APP_NAME}" <${env.SMTP_FROM}>`,
        to: email,
        subject: `Tu código de verificación - ${env.APP_NAME}`,
        html,
      });
      console.log(`Código MFA enviado a ${email}`);
    } catch (error) {
      console.error("Error enviando código MFA:", error);
      throw error;
    }
  }
}
