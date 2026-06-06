import psycopg2
import random
import json
import os
import math
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime, date

RETROALIMENTACIONES = [
    "Buen trabajo", "Necesita mejorar", "Excelente presentación",
    "Revisar conceptos básicos", "Trabajo incompleto",
    "Supera las expectativas", "Buena investigación",
    "Puede mejorar la redacción", "Muy buen análisis",
]

def puntaje_gauss(media, desv, min_v=0, max_v=100):
    p = random.gauss(media, desv)
    return round(max(min_v, min(max_v, p)), 2)

def puntaje_regular(tipo, indice_actividad=None, total_actividades=None):
    if tipo == "EXAMEN":
        if random.random() < 0.15:
            return 0
        return puntaje_gauss(72, 12)
    elif tipo == "TAREA":
        if random.random() < 0.10:
            return 0
        return puntaje_gauss(80, 10)
    elif tipo == "PRACTICA":
        if random.random() < 0.12:
            return 0
        return puntaje_gauss(78, 10)
    elif tipo == "PROYECTO":
        if random.random() < 0.12:
            return 0
        return puntaje_gauss(75, 12)
    return puntaje_gauss(75, 15)

def puntaje_en_riesgo(tipo, indice_actividad=None, total_actividades=None):
    if tipo == "EXAMEN":
        if random.random() < 0.30:
            return 0
        return puntaje_gauss(45, 15, 10, 80)
    elif tipo == "TAREA":
        if random.random() < 0.45:
            return 0
        return puntaje_gauss(55, 20, 10, 90)
    elif tipo == "PRACTICA":
        if random.random() < 0.50:
            return 0
        return puntaje_gauss(50, 18, 10, 85)
    elif tipo == "PROYECTO":
        if random.random() < 0.60:
            return 0
        return puntaje_gauss(40, 20, 5, 80)
    return puntaje_gauss(45, 20, 5, 85)

def puntaje_desertor(tipo, indice_actividad=None, total_actividades=None):
    punto_abandono = random.randint(3, 4)
    if indice_actividad < punto_abandono:
        return puntaje_gauss(65, 15)
    else:
        if random.random() < 0.90:
            return 0
        else:
            return puntaje_gauss(25, 10, 10, 40)

FUNCIONES_PERFIL = {
    "REGULAR": puntaje_regular,
    "EN_RIESGO": puntaje_en_riesgo,
    "DESERTOR": puntaje_desertor,
}

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    conn.autocommit = True
    cur = conn.cursor()

    ruta_matriculas = os.path.join(os.path.dirname(__file__), "matriculas_info.json")
    with open(ruta_matriculas, "r", encoding="utf-8") as f:
        matriculas_info = json.load(f)

    ruta_actividades = os.path.join(os.path.dirname(__file__), "actividades_info.json")
    with open(ruta_actividades, "r", encoding="utf-8") as f:
        actividades_info = json.load(f)

    cur.execute('SELECT DISTINCT "actividadId","estudianteId" FROM calificaciones')
    existentes = set()
    for r in cur.fetchall():
        existentes.add((r[0], r[1]))

    hoy = date.today()
    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    errores = 0

    actividades_por_paralelo = {}
    for act_id, act_info in actividades_info.items():
        p_id = act_info["paraleloId"]
        actividades_por_paralelo.setdefault(p_id, []).append((act_id, act_info))

    for mat_id, mat_info in matriculas_info.items():
        est_id = mat_info["estudianteId"]
        paralelo_id = mat_info["paraleloId"]
        perfil = mat_info["perfil"]
        funcion_puntaje = FUNCIONES_PERFIL.get(perfil, puntaje_regular)

        acts_paralelo = actividades_por_paralelo.get(paralelo_id, [])
        total_acts = len(acts_paralelo)

        for indice, (act_id, act_info) in enumerate(acts_paralelo):
            if (act_id, est_id) in existentes:
                omitidos += 1
                continue

            try:
                tipo = act_info["tipo"]
                es_ultima = act_info.get("esUltimaActividad", False)
                puntaje = funcion_puntaje(tipo, indice, total_acts)

                fecha_entrega_str = act_info.get("fechaEntrega", "")
                try:
                    fecha_entrega = datetime.strptime(fecha_entrega_str, "%Y-%m-%d").date()
                except (ValueError, TypeError):
                    fecha_entrega = hoy

                publicada = fecha_entrega < hoy

                retro = random.choice(RETROALIMENTACIONES) if random.random() < 0.30 else None

                cur.execute(
                    'INSERT INTO calificaciones ("actividadId","estudianteId","puntaje","retroalimentacion","publicada","estado","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,true,%s,%s)',
                    (act_id, est_id, puntaje, retro, publicada, ahora, ahora)
                )
                insertados += 1
            except Exception as e:
                errores += 1
                continue

    print(f"[OK] [calificaciones] insertados: {insertados} | omitidos: {omitidos} | errores: {errores}")
except Exception as e:
    print(f"[ERR] [calificaciones] ERROR: {e}")
finally:
    if conn: conn.close()
