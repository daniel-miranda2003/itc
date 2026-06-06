import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

AULAS = [
    ("AULA-101", "Aula 101", "Planta Baja", 35),
    ("AULA-102", "Aula 102", "Planta Baja", 30),
    ("AULA-201", "Aula 201", "Primer Piso", 28),
    ("AULA-202", "Aula 202", "Primer Piso", 32),
    ("AULA-301", "Aula 301", "Segundo Piso", 25),
    ("LAB-02", "Laboratorio 02", "Segundo Piso", 30),
    ("SALA-AUD", "Sala Auditorio", "Planta Baja", 80),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)
    insertados = 0
    omitidos = 0
    for codigo, nombre, ubicacion, capacidad in AULAS:
        cur.execute('SELECT COUNT(*) FROM aulas WHERE "codigo" = %s', (codigo,))
        if cur.fetchone()[0] > 0:
            omitidos += 1
            continue
        cur.execute(
            'INSERT INTO aulas ("codigo","nombre","ubicacion","capacidad","estado","creadoEn","actualizadoEn") VALUES (%s,%s,%s,%s,true,%s,%s)',
            (codigo, nombre, ubicacion, capacidad, ahora, ahora)
        )
        insertados += 1
    conn.commit()
    print(f"[OK] [aulas] insertados: {insertados} | omitidos: {omitidos} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [aulas] ERROR: {e}")
finally:
    if conn: conn.close()
