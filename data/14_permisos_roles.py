import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

ALL_PERMISOS = [
    ("dashboard:listar", "Ver el panel de inicio", "dashboard"),

    ("usuarios:listar", "Listar usuarios del sistema", "usuarios"),
    ("usuarios:ver", "Ver detalle de un usuario", "usuarios"),
    ("usuarios:crear", "Crear nuevos usuarios", "usuarios"),
    ("usuarios:editar", "Editar usuarios existentes", "usuarios"),
    ("usuarios:estado", "Activar/desactivar usuarios", "usuarios"),

    ("roles:listar", "Listar roles del sistema", "roles"),
    ("roles:ver", "Ver detalle de un rol", "roles"),
    ("roles:crear", "Crear nuevos roles", "roles"),
    ("roles:editar", "Editar roles existentes", "roles"),
    ("roles:estado", "Activar/desactivar roles", "roles"),

    ("permisos:listar", "Listar permisos del sistema", "permisos"),
    ("permisos:ver", "Ver detalle de un permiso", "permisos"),
    ("permisos:crear", "Crear nuevos permisos", "permisos"),
    ("permisos:editar", "Editar permisos existentes", "permisos"),
    ("permisos:estado", "Activar/desactivar permisos", "permisos"),

    ("docentes:listar", "Listar docentes", "docentes"),
    ("docentes:ver", "Ver detalle de un docente", "docentes"),
    ("docentes:crear", "Crear nuevos docentes", "docentes"),
    ("docentes:editar", "Editar docentes existentes", "docentes"),

    ("panel_docente:listar", "Acceder al panel del docente", "panel_docente"),

    ("cursos:listar", "Listar cursos", "cursos"),
    ("cursos:ver", "Ver detalle de un curso", "cursos"),
    ("cursos:crear", "Crear nuevos cursos", "cursos"),
    ("cursos:editar", "Editar cursos existentes", "cursos"),

    ("periodos_academicos:listar", "Listar periodos academicos", "periodos_academicos"),
    ("periodos_academicos:ver", "Ver detalle de un periodo", "periodos_academicos"),
    ("periodos_academicos:crear", "Crear periodos academicos", "periodos_academicos"),
    ("periodos_academicos:editar", "Editar periodos academicos", "periodos_academicos"),
    ("periodos_academicos:establecer_actual", "Establecer periodo como gestión actual", "periodos_academicos"),

    ("modalidades:listar", "Listar modalidades", "modalidades"),
    ("modalidades:ver", "Ver detalle de una modalidad", "modalidades"),
    ("modalidades:crear", "Crear modalidades", "modalidades"),
    ("modalidades:editar", "Editar modalidades", "modalidades"),

    ("programas:listar", "Listar programas", "programas"),
    ("programas:ver", "Ver detalle de un programa", "programas"),
    ("programas:crear", "Crear programas", "programas"),
    ("programas:editar", "Editar programas", "programas"),

    ("aulas:listar", "Listar aulas", "aulas"),
    ("aulas:ver", "Ver detalle de un aula", "aulas"),
    ("aulas:crear", "Crear aulas", "aulas"),
    ("aulas:editar", "Editar aulas", "aulas"),

    ("feriados_academicos:listar", "Listar feriados academicos", "feriados_academicos"),
    ("feriados_academicos:ver", "Ver detalle de un feriado", "feriados_academicos"),
    ("feriados_academicos:crear", "Crear feriados academicos", "feriados_academicos"),
    ("feriados_academicos:editar", "Editar feriados academicos", "feriados_academicos"),

    ("estudiantes:listar", "Listar estudiantes", "estudiantes"),
    ("estudiantes:ver", "Ver detalle de un estudiante", "estudiantes"),
    ("estudiantes:crear", "Crear estudiantes", "estudiantes"),
    ("estudiantes:editar", "Editar estudiantes", "estudiantes"),

    ("matriculas:listar", "Listar matriculas", "matriculas"),
    ("matriculas:ver", "Ver detalle de una matricula", "matriculas"),
    ("matriculas:crear", "Crear matriculas", "matriculas"),
    ("matriculas:editar", "Editar matriculas", "matriculas"),

    ("asistencias:listar", "Listar asistencias", "asistencias"),
    ("asistencias:ver", "Ver detalle de asistencia", "asistencias"),
    ("asistencias:crear", "Registrar asistencias", "asistencias"),
    ("asistencias:editar", "Editar asistencias", "asistencias"),

    ("calificaciones:listar", "Listar calificaciones", "calificaciones"),
    ("calificaciones:ver", "Ver detalle de calificacion", "calificaciones"),
    ("calificaciones:crear", "Registrar calificaciones", "calificaciones"),
    ("calificaciones:editar", "Editar calificaciones", "calificaciones"),

    ("reportes:listar", "Listar reportes", "reportes"),
    ("reportes:ver", "Ver detalle de un reporte", "reportes"),
    ("reportes:exportar", "Exportar reportes", "reportes"),

    ("sesiones:listar", "Listar sesiones de usuario", "sesiones"),
    ("sesiones:ver", "Ver detalle de una sesion", "sesiones"),
    ("sesiones:finalizar", "Finalizar sesiones activas", "sesiones"),

    ("auditoria:listar", "Listar eventos de auditoria", "auditoria"),
    ("auditoria:ver", "Ver detalle de un evento", "auditoria"),

    ("backups:listar", "Listar respaldos", "backups"),
    ("backups:crear", "Crear respaldos", "backups"),
    ("backups:descargar", "Descargar respaldos", "backups"),
    ("backups:restaurar", "Restaurar respaldos", "backups"),
    ("backups:eliminar", "Eliminar respaldos", "backups"),
]

MODULOS_ADMIN = {"usuarios", "roles", "permisos", "sesiones", "auditoria", "backups"}

SECRETARIA_PERMISOS = {
    "estudiantes:listar", "estudiantes:ver", "estudiantes:crear", "estudiantes:editar",
    "matriculas:listar", "matriculas:ver", "matriculas:crear", "matriculas:editar",
    "cursos:listar",
    "docentes:listar",
    "panel_docente:listar",
    "aulas:listar",
    "asistencias:listar",
    "calificaciones:listar",
}

def get_permiso_id(cur, nombre):
    cur.execute('SELECT "id" FROM permisos WHERE "nombre" = %s', (nombre,))
    row = cur.fetchone()
    return row[0] if row else None

def assign_permisos_to_rol(cur, rol_id, permiso_names, ahora):
    for pname in permiso_names:
        pid = get_permiso_id(cur, pname)
        if pid is None:
            continue
        cur.execute(
            'SELECT COUNT(*) FROM "_PermisoToRol" WHERE "A" = %s AND "B" = %s',
            (pid, rol_id)
        )
        if cur.fetchone()[0] == 0:
            cur.execute(
                'INSERT INTO "_PermisoToRol" ("A", "B") VALUES (%s, %s)',
                (pid, rol_id)
            )

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)

    insertados = 0
    omitidos = 0

    for nombre, descripcion, modulo in ALL_PERMISOS:
        cur.execute('SELECT COUNT(*) FROM permisos WHERE "nombre" = %s', (nombre,))
        if cur.fetchone()[0] > 0:
            omitidos += 1
        else:
            cur.execute(
                'INSERT INTO permisos ("nombre","descripcion","modulo","estado","creadoEn","actualizadoEn") VALUES (%s,%s,%s,true,%s,%s)',
                (nombre, descripcion, modulo, ahora, ahora)
            )
            insertados += 1

    conn.commit()
    print(f"[OK] [permisos] insertados: {insertados} | omitidos: {omitidos} | errores: 0")

    role_permisos_map = {}

    all_names = [p[0] for p in ALL_PERMISOS]
    role_permisos_map["ADMINISTRADOR"] = all_names

    gerente_names = [p[0] for p in ALL_PERMISOS if p[0].split(":")[0] not in MODULOS_ADMIN]
    role_permisos_map["GERENTE"] = gerente_names

    role_permisos_map["SECRETARIA"] = list(SECRETARIA_PERMISOS)

    created_role = 0
    for rol_name in ["ADMINISTRADOR", "GERENTE", "SECRETARIA"]:
        cur.execute('SELECT COUNT(*) FROM roles WHERE "nombre" = %s', (rol_name,))
        if cur.fetchone()[0] == 0:
            cur.execute(
                'INSERT INTO roles ("nombre","estado","creadoEn","actualizadoEn") VALUES (%s,true,%s,%s) RETURNING "id"',
                (rol_name, ahora, ahora)
            )
            created_role += 1
            conn.commit()

    conn.commit()
    print(f"[OK] [roles] creados: {created_role} | ya existentes: {3 - created_role}")

    for rol_name, permiso_names in role_permisos_map.items():
        cur.execute('SELECT "id" FROM roles WHERE "nombre" = %s', (rol_name,))
        row = cur.fetchone()
        if row is None:
            print(f"[WARN] Rol {rol_name} no encontrado, saltando asignación")
            continue
        rol_id = row[0]
        cur.execute('DELETE FROM "_PermisoToRol" WHERE "B" = %s', (rol_id,))
        assign_permisos_to_rol(cur, rol_id, permiso_names, ahora)
        conn.commit()
        print(f"[OK] [{rol_name}] permisos asignados: {len(permiso_names)}")

    cur.close()
    conn.close()
    print("[OK] Poblado de permisos y roles completado.")

if __name__ == "__main__":
    main()
