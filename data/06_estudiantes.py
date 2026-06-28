import psycopg2
import random
import json
import os
from config import DATABASE_URL
from helpers import (
    BO_TZ, apellido_paterno_aleatorio, apellido_materno_aleatorio,
    nombre_aleatorio, generar_ci_unico, generar_telefono,
    generar_correo_estudiante_unico, hash_password, fecha_random_entre,
    CIUDADES_ESTUDIANTES,
)
from datetime import datetime, date
from uuid import uuid4

TOTAL_ESTUDIANTES = 750

PERFILES_PONDERADOS = ["REGULAR"] * 65 + ["EN_RIESGO"] * 20 + ["DESERTOR"] * 15

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    cur.execute('SELECT "ci" FROM estudiantes WHERE "ci" IS NOT NULL')
    usados_ci = set(r[0] for r in cur.fetchall())
    cur.execute('SELECT "correo" FROM estudiantes WHERE "correo" IS NOT NULL')
    usados_correo = set(r[0] for r in cur.fetchall())
    cur.execute('SELECT "appUsuario" FROM estudiantes WHERE "appUsuario" IS NOT NULL')
    usados_app_user = set(r[0] for r in cur.fetchall())

    perfiles = {}
    insertados = 0
    omitidos = 0
    errores = 0

    for _ in range(TOTAL_ESTUDIANTES):
        try:
            rnd = random.random()
            if rnd < 0.52:
                genero = "FEMENINO"
            elif rnd < 0.98:
                genero = "MASCULINO"
            else:
                genero = "OTRO"

            apellido = apellido_paterno_aleatorio().upper()
            segundo_apellido = apellido_materno_aleatorio().upper()
            nombre = nombre_aleatorio(genero).upper()
            ci = generar_ci_unico(usados_ci)
            correo = generar_correo_estudiante_unico(nombre, apellido, usados_correo)
            telefono = generar_telefono()
            lugar = random.choice(CIUDADES_ESTUDIANTES)
            anio = random.randint(1995, 2007)
            mes = random.randint(1, 12)
            dia = random.randint(1, 28)
            fecha_nac = date(anio, mes, dia)
            estado = random.random() < 0.98
            app_habilitada = random.random() < 0.95
            app_usuario = f"est_{ci}"
            app_pass = hash_password("Itcedu123*")
            codigo_qr = str(uuid4())
            creado_en = fecha_random_entre(
                datetime(2021, 11, 1), datetime(2022, 1, 28)
            )

            cur.execute('SELECT COUNT(*) FROM estudiantes WHERE "ci" = %s', (ci,))
            if cur.fetchone()[0] > 0:
                omitidos += 1
                continue

            if app_usuario in usados_app_user:
                app_usuario = f"est_{ci}_{random.randint(1,99)}"
            usados_app_user.add(app_usuario)

            cur.execute(
                'INSERT INTO estudiantes ("apellido","segundoApellido","nombre","ci","correo","telefono","genero","fechaNacimiento","lugarNacimiento","imagen","codigoQr","estado","appHabilitada","appContrasenaHash","appUsuario","appTokenFcm","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING "id"',
                (apellido, segundo_apellido, nombre, ci, correo, telefono, genero, fecha_nac, lugar, None, codigo_qr, estado, app_habilitada, app_pass, app_usuario, None, creado_en, creado_en)
            )
            estudiante_id = cur.fetchone()[0]
            perfiles[estudiante_id] = random.choice(PERFILES_PONDERADOS)
            insertados += 1
        except Exception as e:
            errores += 1
            continue

    conn.commit()

    ruta_perfiles = os.path.join(os.path.dirname(__file__), "perfiles_estudiantes.json")
    with open(ruta_perfiles, "w", encoding="utf-8") as f:
        json.dump(perfiles, f, ensure_ascii=False, indent=2)

    print(f"[OK] [estudiantes] insertados: {insertados} | omitidos: {omitidos} | errores: {errores}")
    print(f"  Perfiles guardados en perfiles_estudiantes.json: {len(perfiles)} estudiantes")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [estudiantes] ERROR: {e}")
finally:
    if conn: conn.close()
