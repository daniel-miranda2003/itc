import psycopg2
import random
import json
import os
from datetime import datetime, timedelta
from config import DATABASE_URL
from helpers import BO_TZ

ACTIVIDADES_MODULAR = [
    {"semana": 2, "titulo": "TAREA 1 - EJERCICIOS INTRODUCTORIOS", "peso": 10, "tipo": "TAREA"},
    {"semana": 3, "titulo": "PRÁCTICA 1 - TALLER DE EJERCICIOS BÁSICOS", "peso": 10, "tipo": "PRACTICA"},
    {"semana": 4, "titulo": "TAREA 2 - DESARROLLO DE CONTENIDO INTERMEDIO", "peso": 10, "tipo": "TAREA"},
    {"semana": 6, "titulo": "EXAMEN PARCIAL I", "peso": 30, "tipo": "EXAMEN"},
    {"semana": 6, "titulo": "PRÁCTICA 2 - TALLER GRUPAL", "peso": 10, "tipo": "PRACTICA"},
    {"semana": 7, "titulo": "TAREA 3 - APLICACIÓN PRÁCTICA", "peso": 10, "tipo": "TAREA"},
    {"semana": 8, "titulo": "PRÁCTICA 3 - ESTUDIO DE CASO", "peso": 10, "tipo": "PRACTICA"},
    {"semana": 10, "titulo": "PROYECTO FINAL - TRABAJO INTEGRADOR", "peso": 20, "tipo": "PROYECTO"},
    {"semana": 11, "titulo": "TAREA 4 - INVESTIGACIÓN FINAL", "peso": 10, "tipo": "TAREA"},
    {"semana": 12, "titulo": "EXAMEN FINAL", "peso": 40, "tipo": "EXAMEN"},
]

ACTIVIDADES_SEMESTRAL = [
    {"mes": 1, "titulo": "TAREA 1 - INTRODUCCIÓN Y CONCEPTOS BASE", "peso": 5, "tipo": "TAREA"},
    {"mes": 1, "titulo": "PRÁCTICA 1 - EJERCICIOS INICIALES", "peso": 5, "tipo": "PRACTICA"},
    {"mes": 2, "titulo": "TAREA 2 - DESARROLLO TEMÁTICO", "peso": 5, "tipo": "TAREA"},
    {"mes": 2, "titulo": "PRÁCTICA 2 - TALLER DE APLICACIÓN", "peso": 5, "tipo": "PRACTICA"},
    {"mes": 2, "titulo": "EXAMEN PARCIAL I", "peso": 20, "tipo": "EXAMEN"},
    {"mes": 3, "titulo": "TAREA 3 - ANÁLISIS Y SÍNTESIS", "peso": 5, "tipo": "TAREA"},
    {"mes": 3, "titulo": "PRÁCTICA 3 - RESOLUCIÓN DE CASOS", "peso": 5, "tipo": "PRACTICA"},
    {"mes": 4, "titulo": "TAREA 4 - INVESTIGACIÓN APLICADA", "peso": 5, "tipo": "TAREA"},
    {"mes": 4, "titulo": "PRÁCTICA 4 - TRABAJO COLABORATIVO", "peso": 5, "tipo": "PRACTICA"},
    {"mes": 4, "titulo": "EXAMEN PARCIAL II", "peso": 20, "tipo": "EXAMEN"},
    {"mes": 5, "titulo": "TAREA 5 - PROYECTO INTEGRADOR BORRADOR", "peso": 5, "tipo": "TAREA"},
    {"mes": 5, "titulo": "PROYECTO INTEGRADOR", "peso": 15, "tipo": "PROYECTO"},
    {"mes": 6, "titulo": "TAREA 6 - PREPARACIÓN EXAMEN FINAL", "peso": 5, "tipo": "TAREA"},
    {"mes": 6, "titulo": "PRÁCTICA 5 - SIMULACRO FINAL", "peso": 5, "tipo": "PRACTICA"},
    {"mes": 6, "titulo": "EXAMEN FINAL", "peso": 30, "tipo": "EXAMEN"},
]

DESCRIPCIONES = [
    "Actividad de evaluación del módulo",
    "Trabajo práctico del curso",
    "Evaluación de conocimientos adquiridos",
    "Actividad complementaria del módulo",
    "Evaluación parcial del contenido",
    "Trabajo de investigación aplicada",
]

RETROALIMENTACIONES = [
    "Buen trabajo", "Necesita mejorar", "Excelente presentación",
    "Revisar conceptos básicos", "Trabajo incompleto",
    "Supera las expectativas",
]

def calcular_fecha_entrega(fecha_inicio, modalidad, actividad):
    if modalidad == "MODULAR":
        dias_offset = (actividad["semana"] - 1) * 7 + random.randint(3, 6)
        return fecha_inicio + timedelta(days=dias_offset)
    else:
        dias_offset = (actividad["mes"] - 1) * 30 + random.randint(15, 25)
        return fecha_inicio + timedelta(days=dias_offset)

def generar_titulo_especifico(titulo_base, curso_nombre):
    if "INTRODUCTORIO" in titulo_base or "CONCEPTOS BASE" in titulo_base:
        return f"{titulo_base} - {curso_nombre}"
    if "EXAMEN PARCIAL I" in titulo_base:
        return f"EXAMEN PARCIAL I - {curso_nombre}"
    if "EXAMEN FINAL" in titulo_base:
        return f"EXAMEN FINAL - {curso_nombre}"
    if "PROYECTO" in titulo_base:
        return f"PROYECTO - {curso_nombre}"
    return titulo_base

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    ruta_paralelos = os.path.join(os.path.dirname(__file__), "paralelos_info.json")
    with open(ruta_paralelos, "r", encoding="utf-8") as f:
        paralelos_info = json.load(f)

    ruta_matriculas = os.path.join(os.path.dirname(__file__), "matriculas_info.json")
    with open(ruta_matriculas, "r", encoding="utf-8") as f:
        matriculas_info = json.load(f)

    paralelos_con_estudiantes = set()
    for mat_info in matriculas_info.values():
        paralelos_con_estudiantes.add(mat_info["paraleloId"])

    ahora = datetime.now(BO_TZ)
    hoy = ahora.date()
    insertados = 0
    omitidos = 0
    actividades_info = {}
    contador_act = 0

    for paralelo_id, info in paralelos_info.items():
        if paralelo_id not in paralelos_con_estudiantes:
            omitidos += 1
            continue
        curso_inicio_str = info.get("fechaInicioCurso", "")
        curso_fin_str = info.get("fechaFinCurso", "")
        periodo_inicio_str = info.get("fechaInicioPeriodo", "")
        periodo_fin_str = info.get("fechaFinPeriodo", "")
        modalidad = info["modalidad"]
        docente_id = info["docenteId"]
        curso_nombre = info.get("cursoNombre", "")

        ref_inicio_str = curso_inicio_str if curso_inicio_str else periodo_inicio_str
        ref_fin_str = curso_fin_str if curso_fin_str else periodo_fin_str

        try:
            fecha_ref_inicio = datetime.strptime(ref_inicio_str, "%Y-%m-%d")
        except (ValueError, TypeError):
            continue

        try:
            fecha_ref_fin = datetime.strptime(ref_fin_str, "%Y-%m-%d")
        except (ValueError, TypeError):
            continue

        actividades_template = ACTIVIDADES_MODULAR if modalidad == "MODULAR" else ACTIVIDADES_SEMESTRAL

        for act_template in actividades_template:
            fecha_entrega = calcular_fecha_entrega(fecha_ref_inicio, modalidad, act_template)
            if fecha_entrega > fecha_ref_fin:
                continue

            titulo = generar_titulo_especifico(act_template["titulo"], curso_nombre)
            descripcion = random.choice(DESCRIPCIONES)
            publicada = fecha_entrega.date() < hoy

            creado_en = fecha_entrega - timedelta(days=random.randint(3, 7))

            contador_act += 1

            cur.execute(
                'SELECT COUNT(*) FROM actividades WHERE "titulo" = %s AND "paraleloId" = %s',
                (titulo, paralelo_id)
            )
            if cur.fetchone()[0] > 0:
                omitidos += 1
                continue

            cur.execute(
                'INSERT INTO actividades ("titulo","descripcion","tipo","pesoPct","fechaEntrega","publicada","estado","docenteId","paraleloId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,%s,true,%s,%s,%s,%s) RETURNING "id"',
                (titulo, descripcion, act_template["tipo"], act_template["peso"], fecha_entrega, publicada, docente_id, paralelo_id, creado_en, creado_en)
            )
            actividad_id = cur.fetchone()[0]
            insertados += 1

            actividades_info[actividad_id] = {
                "paraleloId": paralelo_id,
                "periodoId": info["periodoId"],
                "tipo": act_template["tipo"],
                "fechaEntrega": fecha_entrega.strftime("%Y-%m-%d"),
                "esUltimaActividad": (act_template == actividades_template[-1]),
            }

    conn.commit()

    ruta_actividades = os.path.join(os.path.dirname(__file__), "actividades_info.json")
    with open(ruta_actividades, "w", encoding="utf-8") as f:
        json.dump(actividades_info, f, ensure_ascii=False, indent=2)

    print(f"[OK] [actividades] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
    print(f"  Información guardada en actividades_info.json: {len(actividades_info)} actividades")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [actividades] ERROR: {e}")
finally:
    if conn: conn.close()
