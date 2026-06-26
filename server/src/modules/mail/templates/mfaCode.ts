export function getMfaCodeTemplate(
  codigo: string,
  nombreUsuario: string,
): string {
  return `
<!DOCTYPE html>
<html lang="es" style="margin:0;padding:0;background:#f4f6f9">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Código de verificación</title></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:40px 16px">
<tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06)">
<tr><td style="padding:40px 40px 32px;background:linear-gradient(135deg,#0a1628 0%,#1a2744 100%)">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<img src="https://cdn.jsdelivr.net/gh/lucide-icons/lucide@main/icons/shield.svg" width="48" height="48" alt="Seguridad" style="display:block;margin-bottom:16px;opacity:0.9">
<h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.3px">Verificación en dos pasos</h1>
<p style="margin:8px 0 0;font-size:15px;color:#94a3b8;line-height:1.5">Has solicitado un código para iniciar sesión en tu cuenta</p>
</td></tr>
</table>
</td></tr>
<tr><td style="padding:40px 40px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<p style="margin:0 0 8px;font-size:14px;color:#475569;font-weight:500">Hola <strong style="color:#0f172a">${nombreUsuario}</strong>,</p>
<p style="margin:0 0 24px;font-size:14px;color:#64748b;line-height:1.5">Ingresa el siguiente código en la pantalla de verificación para completar tu acceso. Este código expira en <strong style="color:#0f172a">10 minutos</strong>.</p>
<div style="display:inline-block;background:#f8fafc;border:2px dashed #cbd5e1;border-radius:16px;padding:20px 40px;margin-bottom:24px">
<span style="font-family:'Courier New',monospace;font-size:40px;font-weight:800;color:#0a1628;letter-spacing:12px">${codigo}</span>
</div>
<p style="margin:0 0 8px;font-size:13px;color:#94a3b8">Si no solicitaste este código, puedes ignorar este mensaje. No compartas este código con nadie.</p>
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
}
