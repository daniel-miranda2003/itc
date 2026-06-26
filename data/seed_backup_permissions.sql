INSERT INTO permisos (nombre, descripcion, modulo, estado, "actualizadoEn") VALUES
  ('BACKUPS_LEER', 'Ver respaldos de base de datos', 'BACKUPS', true, CURRENT_TIMESTAMP),
  ('BACKUPS_CREAR', 'Crear respaldos de base de datos', 'BACKUPS', true, CURRENT_TIMESTAMP),
  ('BACKUPS_DESCARGAR', 'Descargar archivos de respaldo', 'BACKUPS', true, CURRENT_TIMESTAMP),
  ('BACKUPS_ELIMINAR', 'Eliminar respaldos de base de datos', 'BACKUPS', true, CURRENT_TIMESTAMP)
ON CONFLICT (nombre) DO NOTHING;
