import psycopg2
import random
import json
import os
from collections import defaultdict
from config import DATABASE_URL
from helpers import BO_TZ, fecha_random_entre
from datetime import datetime, timedelta

# Students available per period (growing over time)
GROWTH_PCT = [0.20, 0.35, 0.50, 0.65, 0.75, 0.85, 0.85]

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

    cur.execute('SELECT "id","fechaInicio" FROM periodos_academicos ORDER BY "fechaInicio"')
    periodo_rows = cur.fetchall()
    periodo_order = [r[0] for r in periodo_rows]
    periodos_fecha = {r[0]: r[1] for r in periodo_rows}

    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    matriculas_info = {}
    estudiante_programa = {}

    paralelos_por_periodo = defaultdict(list)
    for pid, info in paralelos_info.items():
        paralelos_por_periodo[info["periodoId"]].append((pid, info))

    for period_idx, period_id in enumerate(periodo_order):
        pool_size = round(len(todos_estudiantes) * GROWTH_PCT[period_idx])
        periodo_pool = random.sample(todos_estudiantes, pool_size)

        paralelos_del_periodo = paralelos_por_periodo.get(period_id, [])

        fecha_inicio_periodo = periodos_fecha.get(period_id)
        if not fecha_inicio_periodo:
            continue
        fecha_limite_matricula = fecha_inicio_periodo + timedelta(days=20)

        total_needed = 0
        necesidades = []
        for paralelo_id, info in paralelos_del_periodo:
            capacidad = info["capacidadMaxima"]
            num_needed = round(capacidad * random.uniform(0.75, 0.95))
            necesidades.append(num_needed)
            total_needed += num_needed

        if total_needed > len(periodo_pool):
            ratio = len(periodo_pool) / total_needed
            necesidades = [max(2, round(n * ratio)) for n in necesidades]

        paralelos_con_necesidad = list(zip(paralelos_del_periodo, necesidades))
        random.shuffle(paralelos_con_necesidad)

        usados_en_periodo = set()

        for (paralelo_id, info), num_needed in paralelos_con_necesidad:
            paralelo_programa = info.get("programaCodigo", "")

            disponibles = [s for s in periodo_pool if s not in usados_en_periodo]

            prog_filtered = []
            for s in disponibles:
                est_prog = estudiante_programa.get(s)
                if est_prog and paralelo_programa and paralelo_programa != est_prog:
                    if random.random() < 0.85:
                        continue
                prog_filtered.append(s)

            if len(prog_filtered) < 2:
                fallback = [s for s in disponibles if s not in prog_filtered]
                if len(fallback) >= 2:
                    prog_filtered = disponibles[:]

            if len(prog_filtered) < 2:
                omitidos += num_needed
                continue

            seleccionados = random.sample(prog_filtered, min(num_needed, len(prog_filtered)))

            for est_id in seleccionados:
                usados_en_periodo.add(est_id)
                if paralelo_programa and est_id not in estudiante_programa:
                    estudiante_programa[est_id] = paralelo_programa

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
                    "periodoId": period_id,
                    "perfil": perfil,
                }

    conn.commit()

    ruta_matriculas = os.path.join(os.path.dirname(__file__), "matriculas_info.json")
    with open(ruta_matriculas, "w", encoding="utf-8") as f:
        json.dump(matriculas_info, f, ensure_ascii=False, indent=2)

    print(f"[OK] [matriculas] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
    print(f"  Informaci\u00f3n guardada en matriculas_info.json: {len(matriculas_info)} matr\u00edculas")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [matriculas] ERROR: {e}")
finally:
    if conn: conn.close()
