export const getWelcomeUserTemplate = (
  email: string,
  password: string,
  appName: string,
): string => {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;">
  <div style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;max-width:600px;margin:40px auto;padding:30px;background:#ffffff;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,0.1);">
    
    <div style="text-align:center;margin-bottom:30px;padding-bottom:20px;border-bottom:2px solid #f0f0f0;">
      <h1 style="color:#334e68;font-size:24px;margin:0 0 10px 0;">¡Bienvenido a ${appName}!</h1>
      <p style="color:#627d98;font-size:14px;margin:0;">Tu cuenta ha sido creada exitosamente</p>
    </div>

    <div style="background:linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);padding:25px;border-radius:10px;margin:25px 0;border-left:4px solid #334e68;">
      <p style="margin:0 0 15px 0;color:#486581;font-size:14px;font-weight:600;">Tus credenciales de acceso:</p>
      
      <div style="background:white;padding:15px;border-radius:8px;margin-bottom:12px;">
        <p style="margin:0 0 5px 0;color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Usuario</p>
        <p style="margin:0;color:#334e68;font-size:16px;font-weight:600;">${email}</p>
      </div>
      
      <div style="background:white;padding:15px;border-radius:8px;">
        <p style="margin:0 0 5px 0;color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Contraseña Temporal</p>
        <p style="margin:0;color:#dd5b00;font-size:20px;font-weight:700;font-family:'Courier New',monospace;letter-spacing:1px;">${password}</p>
      </div>
    </div>

    <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:15px;border-radius:6px;margin:25px 0;">
      <p style="margin:0;color:#92400e;font-size:13px;line-height:1.5;">
        <strong>Importante:</strong> Por seguridad, te recomendamos cambiar tu contraseña inmediatamente después de iniciar sesión por primera vez.
      </p>
    </div>

    <div style="text-align:center;margin-top:30px;padding-top:20px;border-top:2px solid #f0f0f0;">
      <p style="margin:0;color:#94a3b8;font-size:12px;">
        © ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.
      </p>
    </div>
  </div>
</body>
</html>`;
};
