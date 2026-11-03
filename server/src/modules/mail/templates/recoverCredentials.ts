export const getRecoverCredentialsTemplate = (
  nombre: string,
  appUsuario: string,
  contrasena: string,
  appName: string,
): string => {
  return `
<!DOCTYPE html>
<html lang="es" style="margin:0;padding:0;background:#f4f6f9">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Recuperación de credenciales</title></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 16px">
<tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
<tr><td style="padding:40px 40px 32px;background:linear-gradient(135deg,#0a1628 0%,#1a2744 100%)">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<img src="https://cdn.jsdelivr.net/gh/lucide-icons/lucide@main/icons/key-round.svg" width="48" height="48" alt="Recuperación" style="display:block;margin-bottom:16px;opacity:0.9">
<h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.3px">Recuperación de credenciales</h1>
<p style="margin:8px 0 0;font-size:15px;color:#94a3b8;line-height:1.5">Has solicitado el recordatorio de tus credenciales de acceso</p>
</td></tr>
</table>
</td></tr>
<tr><td style="padding:40px 40px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<p style="margin:0 0 8px;font-size:14px;color:#475569;font-weight:500">Hola <strong style="color:#0f172a">${nombre}</strong>,</p>
<p style="margin:0 0 24px;font-size:14px;color:#64748b;line-height:1.5">Recibiste este correo porque solicitaste la recuperación de tus credenciales de acceso a la plataforma ${appName}. A continuación encontrarás tus datos de inicio de sesión.</p>

<div style="width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin-bottom:24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding-bottom:16px;border-bottom:1px solid #e2e8f0">
<p style="margin:0 0 4px;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:1px">Usuario</p>
<p style="margin:0;font-size:15px;color:#0f172a;font-weight:600">${appUsuario}</p>
</td></tr>
<tr><td style="padding-top:16px">
<p style="margin:0 0 4px;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:1px">Contraseña</p>
<p style="margin:0;font-family:'Courier New',monospace;font-size:24px;font-weight:800;color:#0a1628;letter-spacing:4px">${contrasena}</p>
</td></tr>
</table>
</div>

<div style="width:100%;background:#fef3c7;border-left:4px solid #f59e0b;border-radius:6px;padding:16px;margin-bottom:24px">
<p style="margin:0;color:#92400e;font-size:13px;line-height:1.5"><strong>Importante:</strong> Por seguridad, te recomendamos cambiar tu contraseña inmediatamente después de iniciar sesión. Si no solicitaste esta recuperación, contacta al administrador del sistema.</p>
</div>

<p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.5">Si no solicitaste la recuperación de tus credenciales, puedes ignorar este mensaje.</p>
</td></tr>
</table>
</td></tr>
<tr><td style="padding:24px 40px;background:#f8fafc;border-top:1px solid #e2e8f0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.5">Este es un mensaje automático. Por favor no respondas a este correo.<br>© 2026 Instituto Técnico Columbia. Todos los derechos reservados.</p>
</td></tr>
</table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
};
