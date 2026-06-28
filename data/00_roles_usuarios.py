import psycopg2
import bcrypt
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

ROLES_USERS = [
    ("ADMINISTRADOR", "admin@itc.edu.bo", "Itcedu123*"),
    ("GERENTE", "gerente@itc.edu.bo", "Itcedu123*"),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)

    insertados_roles = 0
    omitidos_roles = 0
    insertados_usuarios = 0
    omitidos_usuarios = 0

    for rol_nombre, user_correo, user_password in ROLES_USERS:
        cur.execute('SELECT COUNT(*) FROM roles WHERE "nombre" = %s', (rol_nombre,))
        if cur.fetchone()[0] > 0:
            cur.execute('SELECT "id" FROM roles WHERE "nombre" = %s', (rol_nombre,))
            rol_id = cur.fetchone()[0]
            omitidos_roles += 1
        else:
            cur.execute(
                'INSERT INTO roles ("nombre","estado","creadoEn","actualizadoEn") VALUES (%s,true,%s,%s) RETURNING "id"',
                (rol_nombre, ahora, ahora)
            )
            rol_id = cur.fetchone()[0]
            insertados_roles += 1

        pass_hash = bcrypt.hashpw(user_password.encode('utf-8'), bcrypt.gensalt(10)).decode('utf-8')
        nombre_usuario = "Administrador" if rol_nombre == "ADMINISTRADOR" else "Gerente"

        cur.execute('SELECT COUNT(*) FROM usuarios WHERE "correo" = %s', (user_correo,))
        if cur.fetchone()[0] > 0:
            omitidos_usuarios += 1
        else:
            cur.execute(
                'INSERT INTO usuarios ("correo","contrasena","estado","rolId","nombreUsuario","dosFactorHabilitado","creadoEn","actualizadoEn") VALUES (%s,%s,true,%s,%s,false,%s,%s)',
                (user_correo, pass_hash, rol_id, nombre_usuario, ahora, ahora)
            )
            insertados_usuarios += 1

    conn.commit()
    print(f"[OK] [roles] insertados: {insertados_roles} | omitidos: {omitidos_roles} | errores: 0")
    print(f"[OK] [usuarios_admin] insertados: {insertados_usuarios} | omitidos: {omitidos_usuarios} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [roles_usuarios] ERROR: {e}")
finally:
    if conn: conn.close()
