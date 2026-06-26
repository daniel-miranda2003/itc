DELETE FROM "_PermisoToRol"
WHERE "B" = (SELECT id FROM roles WHERE nombre = 'GERENTE')
  AND "A" IN (SELECT id FROM permisos WHERE modulo = 'BACKUPS');
