import psycopg2
import random
import json
import os
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

MATCHING_PALABRAS = {
    "CONTAB": ["Contaduría", "Tributación"],
    "TRIBUT": ["Contaduría", "Tributación"],
    "FISCAL": ["Contaduría", "Tributación"],
    "COSTOS": ["Contaduría", "Tributación"],
    "CONTAD": ["Contaduría", "Tributación"],
    "AUDITOR": ["Contaduría", "Tributación"],
    "ADMIN": ["Administración", "Gestión"],
    "GESTION": ["Administración", "Gestión"],
    "EMPRESA": ["Administración", "Gestión"],
    "TALENTO": ["Administración", "Gestión"],
    "EMPREN": ["Administración", "Gestión"],
    "LIDER": ["Administración", "Gestión"],
    "COMUNIC": ["Administración", "Gestión"],
    "ETICA": ["Administración", "Gestión"],
    "COMERCIO": ["Comercio"],
    "NEGOCIO": ["Comercio"],
    "LOGISTICA": ["Comercio"],
    "ADUANER": ["Aduanera"],
    "VALORAC": ["Aduanera"],
    "ARANCEL": ["Aduanera"],
    "REGIMEN": ["Aduanera"],
    "DISE": ["Diseño"],
    "FOTOGR": ["Diseño"],
    "AUDIOVIS": ["Diseño"],
    "MULTIMEDIA": ["Diseño"],
    "ILUSTR": ["Diseño"],
    "ANIMAC": ["Diseño"],
    "UX/UI": ["Diseño"],
    "BRANDING": ["Diseño"],
    "EDICION": ["Diseño"],
    "PROGRAM": ["Sistemas", "Programación"],
    "BASE DE DATOS": ["Sistemas", "Programación"],
    "REDES": ["Sistemas", "Programación"],
    "SEGURIDAD": ["Sistemas", "Programación"],
    "ESTRUCTURA DE DATOS": ["Sistemas", "Programación"],
    "INGENIERIA DE SOFTWARE": ["Sistemas", "Programación"],
    "SISTEMAS OPERATIVOS": ["Sistemas", "Programación"],
    "INTELIGENCIA": ["Sistemas", "Programación"],
    "MARKETING": ["Marketing"],
    "VENTAS": ["Marketing"],
    "OFIMATI": ["Sistemas", "Programación"],
    "FINANZ": ["Contaduría", "Administración"],
    "LEGISL": ["Contaduría", "Administración"],
    "DERECH": ["Aduanera", "Comercio"],
    "MATE": ["Sistemas", "Administración"],
    "IDIOM": ["Idiomas"],
}


def encontrar_docente_para_curso(curso_nombre, docentes):
    for palabra_clave, especialidades in MATCHING_PALABRAS.items():
        if palabra_clave in curso_nombre.upper():
            for doc in docentes:
                doc_esp = (doc["especialidad"] or "").upper()
                for esp in especialidades:
                    if esp.upper() in doc_esp:
                        return doc
    return random.choice(docentes)


conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    cur.execute('SELECT "id","nombre","modalidadId","periodoId","fechaInicio" FROM cursos WHERE "estado" = true')
    cursos_rows = cur.fetchall()

    cur.execute('SELECT "id","especialidad" FROM docentes WHERE "estado" = true')
    docentes = [{"id": r[0], "especialidad": r[1] or ""} for r in cur.fetchall()]

    cur.execute('SELECT "id","nombre" FROM modalidades')
    modalidades = {r[1]: r[0] for r in cur.fetchall()}

    cur.execute('SELECT "id","nombre","fechaInicio","fechaFin" FROM periodos_academicos')
    periodos = {r[0]: {"nombre": r[1], "inicio": r[2], "fin": r[3]} for r in cur.fetchall()}

    cur.execute('SELECT DISTINCT "codigo" FROM aulas WHERE "estado" = true')
    aulas_existentes = [r[0] for r in cur.fetchall()]

    if not aulas_existentes:
        raise Exception("No hay aulas disponibles")

    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    paralelos_info = {}

    for curso_id, curso_nombre, modalidad_id, periodo_id, fecha_inicio in cursos_rows:
        modalidad_nombre = None
        for mnom, mid in modalidades.items():
            if mid == modalidad_id:
                modalidad_nombre = mnom
                break
        if not modalidad_nombre:
            continue

        periodo_info = periodos.get(periodo_id, {})
        periodo_nombre = periodo_info.get("nombre", "")
        periodo_inicio = periodo_info.get("inicio")
        periodo_fin = periodo_info.get("fin")

        num_paralelos = random.choices([2, 3, 1], weights=[50, 30, 20])[0]

        docente = encontrar_docente_para_curso(curso_nombre, docentes)
        docente_id = docente["id"]
        turnos_disponibles = random.sample(["MANANA", "TARDE", "NOCHE"], 3)

        for p_idx in range(num_paralelos):
            codigo = chr(65 + p_idx)
            nombre_paralelo = f"PARALELO {codigo}"
            turno = turnos_disponibles[p_idx % len(turnos_disponibles)]
            capacidad = random.randrange(25, 41, 5)

            cur.execute(
                'SELECT COUNT(*) FROM paralelos WHERE "cursoId" = %s AND "codigo" = %s',
                (curso_id, codigo)
            )
            if cur.fetchone()[0] > 0:
                omitidos += 1
                continue

            cur.execute(
                'INSERT INTO paralelos ("codigo","nombre","turno","capacidadMaxima","estado","cursoId","docenteId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,true,%s,%s,%s,%s) RETURNING "id"',
                (codigo, nombre_paralelo, turno, capacidad, curso_id, docente_id, ahora, ahora)
            )
            paralelo_id = cur.fetchone()[0]
            insertados += 1

            paralelos_info[paralelo_id] = {
                "cursoId": curso_id,
                "cursoNombre": curso_nombre,
                "periodoId": periodo_id,
                "periodoNombre": periodo_nombre,
                "fechaInicioPeriodo": periodo_inicio.strftime("%Y-%m-%d") if periodo_inicio else "",
                "fechaFinPeriodo": periodo_fin.strftime("%Y-%m-%d") if periodo_fin else "",
                "docenteId": docente_id,
                "turno": turno,
                "capacidadMaxima": capacidad,
                "modalidad": modalidad_nombre,
            }

    conn.commit()

    ruta_paralelos = os.path.join(os.path.dirname(__file__), "paralelos_info.json")
    with open(ruta_paralelos, "w", encoding="utf-8") as f:
        json.dump(paralelos_info, f, ensure_ascii=False, indent=2)

    print(f"[OK] [paralelos] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
    print(f"  Informacion guardada en paralelos_info.json: {len(paralelos_info)} paralelos")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [paralelos] ERROR: {e}")
finally:
    if conn: conn.close()
