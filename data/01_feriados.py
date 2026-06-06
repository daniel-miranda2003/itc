import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

FERIADOS = [
    (1, 1, "Año Nuevo"),
    (22, 1, "Día del Estado Plurinacional"),
    (2, 2, "Día de la Candelaria"),
    (1, 5, "Día del Trabajo"),
    (3, 6, "Corpus Christi"),
    (21, 6, "Año Nuevo Andino Amazónico"),
    (16, 7, "Aniversario de La Paz"),
    (6, 8, "Día de la Independencia"),
    (7, 8, "Día de la Independencia (feriado puente)"),
    (2, 11, "Día de los Difuntos"),
    (3, 11, "Día de los Difuntos (feriado puente)"),
    (25, 12, "Navidad"),
    (31, 12, "Fin de Año"),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    for dia, mes, nombre in FERIADOS:
        cur.execute('SELECT COUNT(*) FROM feriados_academicos WHERE "mes" = %s AND "dia" = %s', (mes, dia))
        if cur.fetchone()[0] > 0:
            omitidos += 1
            continue
        cur.execute(
            'INSERT INTO feriados_academicos ("nombre","dia","mes","estado","creadoEn","actualizadoEn") VALUES (%s,%s,%s,true,%s,%s)',
            (nombre, dia, mes, ahora, ahora)
        )
        insertados += 1
    conn.commit()
    print(f"[OK] [feriados_academicos] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [feriados_academicos] ERROR: {e}")
finally:
    if conn: conn.close()
