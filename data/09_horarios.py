import psycopg2
import random
import json
import os
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

BLOQUES = {
    "MANANA": [("07:00","09:00"), ("09:00","11:00"), ("11:00","13:00")],
    "TARDE":  [("14:00","16:00"), ("16:00","18:00")],
    "NOCHE":  [("18:30","20:30"), ("19:00","21:00")],
}

DIAS_MODULAR = [
    ["LUNES", "MIERCOLES", "VIERNES"],
    ["MARTES", "JUEVES", "SABADO"],
]

DIAS_SEMESTRAL = [["LUNES", "MIERCOLES", "VIERNES"]]

AULAS_PREFERENCIA = {
    "LAB-01": "Sistemas",
    "LAB-02": "Diseño",
}

def aula_para_curso(curso_nombre, aulas_disponibles):
    if not aulas_disponibles:
        return None
    if "PROGRAM" in curso_nombre.upper() or "BASE DE DATOS" in curso_nombre.upper() or "REDES" in curso_nombre.upper() or "SEGURIDAD" in curso_nombre.upper():
        for a in aulas_disponibles:
            if a["codigo"] == "LAB-01":
                return a
        for a in aulas_disponibles:
            if a["codigo"] == "LAB-02":
                return a
    if "DISEÑO" in curso_nombre.upper() or "FOTOGR" in curso_nombre.upper() or "AUDIOVIS" in curso_nombre.upper() or "MULTIMEDIA" in curso_nombre.upper():
        for a in aulas_disponibles:
            if a["codigo"] == "LAB-02":
                return a
    aulas_filtradas = [a for a in aulas_disponibles if a["codigo"] not in ("SALA-AUD", "LAB-01", "LAB-02")]
    if not aulas_filtradas:
        aulas_filtradas = [a for a in aulas_disponibles if a["codigo"] != "SALA-AUD"]
    return random.choice(aulas_filtradas) if aulas_filtradas else random.choice(aulas_disponibles)

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    ruta_paralelos = os.path.join(os.path.dirname(__file__), "paralelos_info.json")
    with open(ruta_paralelos, "r", encoding="utf-8") as f:
        paralelos_info = json.load(f)

    cur.execute('SELECT "id","codigo","nombre" FROM aulas WHERE "estado" = true')
    todas_aulas = [{"id": r[0], "codigo": r[1], "nombre": r[2]} for r in cur.fetchall()]

    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0

    for paralelo_id, info in paralelos_info.items():
        turno = info["turno"]
        modalidad = info["modalidad"]
        curso_nombre = info.get("cursoNombre", "")

        bloques = BLOQUES.get(turno, [("07:00","09:00")])

        if modalidad == "MODULAR":
            dias_opciones = DIAS_MODULAR
        else:
            dias_opciones = DIAS_SEMESTRAL

        dias = random.choice(dias_opciones)
        bloque = random.choice(bloques)
        hora_inicio, hora_fin = bloque

        aulas_usadas_en_bloque = set()

        for dia in dias:
            aulas_disponibles = todas_aulas[:]
            aula = aula_para_curso(curso_nombre, aulas_disponibles)
            if not aula:
                continue

            cur.execute(
                'SELECT COUNT(*) FROM horarios_curso WHERE "paraleloId" = %s AND "diaSemana" = %s AND "horaInicio" = %s AND "horaFin" = %s',
                (paralelo_id, dia, hora_inicio, hora_fin)
            )
            if cur.fetchone()[0] > 0:
                omitidos += 1
                continue

            cur.execute(
                'INSERT INTO horarios_curso ("aulaId","diaSemana","horaInicio","horaFin","paraleloId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,%s,%s,%s)',
                (aula["id"], dia, hora_inicio, hora_fin, paralelo_id, ahora, ahora)
            )
            insertados += 1

    conn.commit()
    print(f"[OK] [horarios_curso] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [horarios] ERROR: {e}")
finally:
    if conn: conn.close()
