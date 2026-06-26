INSERT INTO "_PermisoToRol" ("A", "B")
SELECT p.id, r.id
FROM permisos p, roles r
WHERE p.modulo = 'BACKUPS'
  AND r.nombre IN ('ADMINISTRADOR', 'GERENTE')
  AND NOT EXISTS (
    SELECT 1 FROM "_PermisoToRol" pr
    WHERE pr."A" = p.id AND pr."B" = r.id
  );
