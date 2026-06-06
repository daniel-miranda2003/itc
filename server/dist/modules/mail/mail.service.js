import nodemailer from "nodemailer";
import { env } from "../../config/env";
import { getWelcomeUserTemplate } from "../../modules/mail/templates/welcomeUser";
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
    static async sendUserPassword(email, password) {
        const html = getWelcomeUserTemplate(email, password, env.APP_NAME);
        try {
            await transporter.sendMail({
                from: `"${env.APP_NAME}" <${env.SMTP_FROM}>`,
                to: email,
                subject: `Tus credenciales de acceso - ${env.APP_NAME}`,
                html,
            });
            console.log(`Correo enviado a ${email}`);
        }
        catch (error) {
            console.error("Error enviando correo:", error);
            throw error;
        }
    }
}
