SELECT r.nombre as rol, p.nombre as permiso
FROM roles r
JOIN "_PermisoToRol" pr ON pr."B" = r.id
JOIN permisos p ON p.id = pr."A"
WHERE p.modulo = 'BACKUPS'
ORDER BY r.nombre, p.nombre;
