import psycopg2
import random
import json
import os
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime, timedelta, date

DIA_SEMANA_MAP = {
    "LUNES": 0, "MARTES": 1, "MIERCOLES": 2,
    "JUEVES": 3, "VIERNES": 4, "SABADO": 5, "DOMINGO": 6,
}

DIAS_NUM_MAP = {v: k for k, v in DIA_SEMANA_MAP.items()}

REGULAR_PROB = {
    0: {"PRESENTE": 0.85, "TARDE": 0.05, "AUSENTE": 0.08, "LICENCIA": 0.02},
}

EN_RIESGO_PROB_SEM1 = {
    0: {"PRESENTE": 0.85, "TARDE": 0.05, "AUSENTE": 0.08, "LICENCIA": 0.02},
}

EN_RIESGO_PROB_SEM2 = {
    0: {"PRESENTE": 0.65, "TARDE": 0.10, "AUSENTE": 0.22, "LICENCIA": 0.03},
}

EN_RIESGO_PROB_SEM3 = {
    0: {"PRESENTE": 0.45, "TARDE": 0.08, "AUSENTE": 0.42, "LICENCIA": 0.05},
}

DESERTOR_PROB_SEM1 = {
    0: {"PRESENTE": 0.80, "TARDE": 0.08, "AUSENTE": 0.10, "LICENCIA": 0.02},
}

DESERTOR_PROB_SEM2 = {
    0: {"PRESENTE": 0.05, "TARDE": 0.02, "AUSENTE": 0.90, "LICENCIA": 0.03},
}

JUSTIFICACIONES = [
    "Cita médica", "Trámites personales", "Viaje familiar", "Enfermedad",
]

def elegir_estado(probabilidades):
    r = random.random()
    acum = 0
    for estado, prob in probabilidades[0].items():
        acum += prob
        if r < acum:
            return estado
    return "AUSENTE"

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()

    ruta_matriculas = os.path.join(os.path.dirname(__file__), "matriculas_info.json")
    with open(ruta_matriculas, "r", encoding="utf-8") as f:
        matriculas_info = json.load(f)

    ruta_paralelos = os.path.join(os.path.dirname(__file__), "paralelos_info.json")
    with open(ruta_paralelos, "r", encoding="utf-8") as f:
        paralelos_info = json.load(f)

    cur.execute('SELECT "id","nombre","fechaInicio","fechaFin" FROM periodos_academicos')
    periodos = {}
    for r in cur.fetchall():
        periodos[r[0]] = {"nombre": r[1], "inicio": r[2], "fin": r[3]}

    cur.execute('SELECT "id","paraleloId","diaSemana","horaInicio" FROM horarios_curso')
    horarios_por_paralelo = {}
    for r in cur.fetchall():
        horarios_por_paralelo.setdefault(r[1], []).append({
            "id": r[0], "dia_semana": r[2], "hora_inicio": r[3],
        })

    cur.execute('SELECT "dia","mes" FROM feriados_academicos WHERE "estado" = true')
    feriados = set()
    for r in cur.fetchall():
        feriados.add((r[1], r[0]))

    cur.execute('SELECT "estudianteId","paraleloId","fecha" FROM asistencias')
    existentes = set()
    for r in cur.fetchall():
        fecha_str = r[2].strftime("%Y-%m-%d") if hasattr(r[2], 'strftime') else str(r[2])[:10]
        existentes.add((r[0], r[1], fecha_str))

    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    errores = 0

    matriculas_por_paralelo = {}
    for mat_id, mat_info in matriculas_info.items():
        p_id = mat_info["paraleloId"]
        matriculas_por_paralelo.setdefault(p_id, []).append(mat_info)

    for paralelo_id, info_paralelo in paralelos_info.items():
        periodo_id = info_paralelo["periodoId"]
        periodo_info = periodos.get(periodo_id)
        if not periodo_info:
            continue

        curso_inicio_str = info_paralelo.get("fechaInicioCurso", "")
        curso_fin_str = info_paralelo.get("fechaFinCurso", "")

        if curso_inicio_str and curso_fin_str:
            fecha_inicio = datetime.strptime(curso_inicio_str, "%Y-%m-%d")
            fecha_fin = datetime.strptime(curso_fin_str, "%Y-%m-%d")
        else:
            fecha_inicio = periodo_info["inicio"]
            fecha_fin = periodo_info["fin"]
            fecha_inicio = fecha_inicio.replace(tzinfo=None) if hasattr(fecha_inicio, 'replace') else fecha_inicio
            fecha_fin = fecha_fin.replace(tzinfo=None) if hasattr(fecha_fin, 'replace') else fecha_fin

        if isinstance(fecha_inicio, datetime):
            fecha_inicio = fecha_inicio.date()
        if isinstance(fecha_fin, datetime):
            fecha_fin = fecha_fin.date()

        horarios_paralelo = horarios_por_paralelo.get(paralelo_id, [])
        if not horarios_paralelo:
            continue

        dias_semana = []
        hora_inicio_bloque = horarios_paralelo[0]["hora_inicio"]
        for h in horarios_paralelo:
            dia_num = DIA_SEMANA_MAP.get(h["dia_semana"])
            if dia_num is not None:
                dias_semana.append(dia_num)

        fechas_clase = []
        fecha_actual = fecha_inicio
        while fecha_actual <= fecha_fin:
            if fecha_actual.weekday() in dias_semana:
                if (fecha_actual.month, fecha_actual.day) not in feriados:
                    fechas_clase.append(fecha_actual)
            fecha_actual += timedelta(days=1)

        matriculas_paralelo = matriculas_por_paralelo.get(paralelo_id, [])

        for idx_clase, fecha_clase in enumerate(fechas_clase):
            semana = idx_clase // len(dias_semana) if dias_semana else 0

            for mat_est in matriculas_paralelo:
                est_id = mat_est["estudianteId"]
                perfil = mat_est.get("perfil", "REGULAR")
                fecha_str = fecha_clase.strftime("%Y-%m-%d")

                if (est_id, paralelo_id, fecha_str) in existentes:
                    omitidos += 1
                    continue

                try:
                    if perfil == "REGULAR":
                        estado = elegir_estado(REGULAR_PROB)
                    elif perfil == "EN_RIESGO":
                        if semana < 4:
                            estado = elegir_estado(EN_RIESGO_PROB_SEM1)
                        elif semana < 8:
                            estado = elegir_estado(EN_RIESGO_PROB_SEM2)
                        else:
                            estado = elegir_estado(EN_RIESGO_PROB_SEM3)
                    elif perfil == "DESERTOR":
                        if semana < 4:
                            estado = elegir_estado(DESERTOR_PROB_SEM1)
                        else:
                            estado = elegir_estado(DESERTOR_PROB_SEM2)
                    else:
                        estado = elegir_estado(REGULAR_PROB)

                    fecha_midnight = datetime(
                        fecha_clase.year, fecha_clase.month, fecha_clase.day,
                        0, 0,
                        tzinfo=BO_TZ
                    )

                    hora_min, hora_seg = hora_inicio_bloque.split(":")
                    fecha_hora_clase = datetime(
                        fecha_clase.year, fecha_clase.month, fecha_clase.day,
                        int(hora_min), int(hora_seg),
                        tzinfo=BO_TZ
                    )

                    entrada_en = None
                    salida_en = None
                    justificacion = None

                    if estado in ("PRESENTE", "TARDE"):
                        min_retraso = random.randint(0, 15) if estado == "PRESENTE" else random.randint(15, 45)
                        entrada_en = fecha_hora_clase + timedelta(minutes=min_retraso)
                        salida_en = fecha_hora_clase + timedelta(hours=2) - timedelta(minutes=random.randint(0, 5))
                    elif estado == "LICENCIA":
                        justificacion = random.choice(JUSTIFICACIONES)

                    cur.execute(
                        'INSERT INTO asistencias ("estudianteId","fecha","estadoAsistencia","entradaEn","salidaEn","justificacion","paraleloId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)',
                        (est_id, fecha_midnight, estado, entrada_en, salida_en, justificacion, paralelo_id, ahora, ahora)
                    )
                    insertados += 1
                except Exception as e:
                    errores += 1
                    continue

            if insertados % 5000 == 0 and insertados > 0:
                print(f"  ... {insertados} asistencias insertadas hasta ahora")

    print(f"[OK] [asistencias] insertados: {insertados} | omitidos: {omitidos} | errores: {errores}")
except Exception as e:
    print(f"[ERR] [asistencias] ERROR: {e}")
finally:
    if conn: conn.close()
