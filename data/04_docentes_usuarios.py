import psycopg2
import random
from config import DATABASE_URL
from helpers import (
    BO_TZ, apellido_paterno_aleatorio, apellido_materno_aleatorio,
    nombre_aleatorio, generar_ci_unico, generar_telefono,
    generar_correo_docente_unico, hash_password, fecha_random_entre,
    CIUDADES_DOCENTES,
)
from datetime import datetime, date

ESPECIALIDADES = [
    "Administración de Empresas y Gestión",
    "Administración de Empresas y Gestión",
    "Administración de Empresas y Gestión",
    "Contaduría, Tributación y Finanzas",
    "Contaduría, Tributación y Finanzas",
    "Contaduría, Tributación y Finanzas",
    "Comercio Internacional y Aduanas",
    "Comercio Internacional y Aduanas",
    "Diseño Gráfico y Multimedia",
    "Diseño Gráfico y Multimedia",
    "Sistemas, Programación y Redes",
    "Sistemas, Programación y Redes",
    "Marketing Digital",
    "Logística y Transporte",
    "Idiomas y Comunicación",
]

GRADOS = ["LICENCIATURA"] * 7 + ["MAESTRIA"] * 2 + ["TECNICO SUPERIOR"] * 1

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    cur.execute('SELECT "ci" FROM docentes')
    usados_ci = set(r[0] for r in cur.fetchall())
    cur.execute('SELECT "correo" FROM docentes WHERE "correo" IS NOT NULL')
    usados_correo = set(r[0] for r in cur.fetchall())
    cur.execute('SELECT "correo" FROM usuarios')
    usados_correo_user = set(r[0] for r in cur.fetchall())
    cur.execute('SELECT "id" FROM roles WHERE "nombre" = %s', ("ADMINISTRADOR",))
    fila_rol = cur.fetchone()
    if not fila_rol:
        raise Exception("Rol ADMINISTRADOR no encontrado")
    rol_id = fila_rol[0]

    insertados_doc = 0
    omitidos_doc = 0
    insertados_user = 0
    omitidos_user = 0

    for i in range(15):
        genero = "MASCULINO" if random.random() < 0.6 else "FEMENINO"
        apellido = apellido_paterno_aleatorio().upper()
        segundo_apellido = apellido_materno_aleatorio().upper()
        if random.random() < 0.3:
            segundo_apellido = None
        nombre = nombre_aleatorio(genero).upper()
        ci = generar_ci_unico(usados_ci)
        telefono = generar_telefono()
        correo = generar_correo_docente_unico(nombre, apellido, usados_correo)
        pass_hash = hash_password("Columbia2024!")
        lugar = random.choice(CIUDADES_DOCENTES)
        anio = random.randint(1968, 1990)
        mes = random.randint(1, 12)
        dia = random.randint(1, 28)
        fecha_nac = date(anio, mes, dia)
        especialidad = ESPECIALIDADES[i]
        grado = random.choice(GRADOS)
        creado_en = fecha_random_entre(
            datetime(2021, 10, 1), datetime(2022, 1, 31)
        )

        cur.execute('SELECT COUNT(*) FROM docentes WHERE "ci" = %s', (ci,))
        if cur.fetchone()[0] > 0:
            omitidos_doc += 1
            omitidos_user += 1
            continue

        cur.execute(
            'INSERT INTO docentes ("apellido","segundoApellido","nombre","ci","fechaNacimiento","lugarNacimiento","telefono","genero","especialidad","correo","contrasena","estado","creadoEn","actualizadoEn","gradoAcademico") VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,true,%s,%s,%s) RETURNING "id"',
            (apellido, segundo_apellido, nombre, ci, fecha_nac, lugar, telefono, genero, especialidad, correo, pass_hash, creado_en, creado_en, grado)
        )
        docente_id = cur.fetchone()[0]
        insertados_doc += 1

        nombre_usuario = f"{nombre} {apellido}".strip()
        if segundo_apellido:
            nombre_usuario += f" {segundo_apellido}"

        cur.execute('SELECT COUNT(*) FROM usuarios WHERE "correo" = %s', (correo,))
        if cur.fetchone()[0] > 0:
            omitidos_user += 1
        else:
            cur.execute(
                'INSERT INTO usuarios ("correo","contrasena","estado","rolId","nombreUsuario","dosFactorHabilitado","creadoEn","actualizadoEn") VALUES (%s,%s,true,%s,%s,false,%s,%s)',
                (correo, pass_hash, rol_id, nombre_usuario, creado_en, creado_en)
            )
            insertados_user += 1

    conn.commit()
    print(f"[OK] [docentes] insertados: {insertados_doc} | omitidos: {omitidos_doc} | errores: 0")
    print(f"[OK] [usuarios] insertados: {insertados_user} | omitidos: {omitidos_user} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [docentes_usuarios] ERROR: {e}")
finally:
    if conn: conn.close()
