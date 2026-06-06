import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

PERIODOS = [
    ("GESTIÓN I-2022", "2022-02-07 08:00:00", "2022-11-25 18:00:00", False),
    ("GESTIÓN II-2022", "2022-07-04 08:00:00", "2022-11-25 18:00:00", False),
    ("GESTIÓN I-2023", "2023-02-06 08:00:00", "2023-06-23 18:00:00", False),
    ("GESTIÓN II-2023", "2023-07-03 08:00:00", "2023-11-24 18:00:00", False),
    ("GESTIÓN I-2024", "2024-02-05 08:00:00", "2024-06-21 18:00:00", False),
    ("GESTIÓN II-2024", "2024-07-01 08:00:00", "2024-11-22 18:00:00", False),
    ("GESTIÓN I-2025", "2025-02-03 08:00:00", "2025-06-20 18:00:00", False),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    for nombre, inicio, fin, es_actual in PERIODOS:
        cur.execute('SELECT COUNT(*) FROM periodos_academicos WHERE "nombre" = %s', (nombre,))
        if cur.fetchone()[0] > 0:
            omitidos += 1
            continue
        cur.execute(
            'INSERT INTO periodos_academicos ("nombre","fechaInicio","fechaFin","esActual","estado","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,true,%s,%s)',
            (nombre, inicio, fin, es_actual, ahora, ahora)
        )
        insertados += 1
    conn.commit()
    print(f"[OK] [periodos_academicos] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [periodos_academicos] ERROR: {e}")
finally:
    if conn: conn.close()
