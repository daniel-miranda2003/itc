import psycopg2
import random
import json
import os
from config import DATABASE_URL
from helpers import BO_TZ, fecha_random_entre
from datetime import datetime, timedelta

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    ruta_paralelos = os.path.join(os.path.dirname(__file__), "paralelos_info.json")
    with open(ruta_paralelos, "r", encoding="utf-8") as f:
        paralelos_info = json.load(f)

    ruta_perfiles = os.path.join(os.path.dirname(__file__), "perfiles_estudiantes.json")
    with open(ruta_perfiles, "r", encoding="utf-8") as f:
        perfiles = json.load(f)

    cur.execute('SELECT "id" FROM estudiantes WHERE "estado" = true')
    todos_estudiantes = [r[0] for r in cur.fetchall()]

    cur.execute('SELECT "id","fechaInicio" FROM periodos_academicos')
    periodos_fecha = {r[0]: r[1] for r in cur.fetchall()}

    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    matriculas_info = {}

    estudiante_periodos = {}

    paralelos_ordenados = sorted(
        paralelos_info.items(),
        key=lambda x: periodos_fecha.get(x[1]["periodoId"], datetime.min)
    )

    for paralelo_id, info in paralelos_ordenados:
        periodo_id = info["periodoId"]
        capacidad = info["capacidadMaxima"]

        num_estudiantes = round(capacidad * random.uniform(0.75, 0.95))

        estudiantes_disponibles = [
            e for e in todos_estudiantes
            if periodo_id not in estudiante_periodos.get(e, [])
        ]

        if not estudiantes_disponibles:
            omitidos += num_estudiantes
            continue

        seleccionados = random.sample(
            estudiantes_disponibles,
            min(num_estudiantes, len(estudiantes_disponibles))
        )

        fecha_inicio_periodo = periodos_fecha.get(periodo_id)
        if not fecha_inicio_periodo:
            continue
        fecha_limite_matricula = fecha_inicio_periodo + timedelta(days=20)

        for est_id in seleccionados:
            if periodo_id not in estudiante_periodos.get(est_id, []):
                estudiante_periodos.setdefault(est_id, []).append(periodo_id)

            fecha_mat = fecha_random_entre(fecha_inicio_periodo, fecha_limite_matricula)
            tipo_pago = "CONTADO" if random.random() < 0.65 else "MENSUAL"
            perfil = perfiles.get(est_id, "REGULAR")

            if perfil == "REGULAR":
                estado = random.random() < 0.98
            elif perfil == "EN_RIESGO":
                estado = random.random() < 0.88
            else:
                estado = random.random() < 0.75

            cur.execute(
                'SELECT COUNT(*) FROM matriculas WHERE "estudianteId" = %s AND "paraleloId" = %s',
                (est_id, paralelo_id)
            )
            if cur.fetchone()[0] > 0:
                omitidos += 1
                continue

            cur.execute(
                'INSERT INTO matriculas ("estudianteId","fechaMatricula","tipoPago","estado","paraleloId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,%s,%s) RETURNING "id"',
                (est_id, fecha_mat, tipo_pago, estado, paralelo_id, ahora, ahora)
            )
            mat_id = cur.fetchone()[0]
            insertados += 1

            matriculas_info[mat_id] = {
                "estudianteId": est_id,
                "paraleloId": paralelo_id,
                "periodoId": periodo_id,
                "perfil": perfil,
            }

    conn.commit()

    ruta_matriculas = os.path.join(os.path.dirname(__file__), "matriculas_info.json")
    with open(ruta_matriculas, "w", encoding="utf-8") as f:
        json.dump(matriculas_info, f, ensure_ascii=False, indent=2)

    print(f"[OK] [matriculas] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
    print(f"  Información guardada en matriculas_info.json: {len(matriculas_info)} matrículas")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [matriculas] ERROR: {e}")
finally:
    if conn: conn.close()
