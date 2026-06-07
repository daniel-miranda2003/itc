import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

PROGRAMAS = [
    ("ADM-EMP", "Administración de Empresas"),
    ("COM-INT", "Comercio Internacional"),
    ("ADM-ADU", "Administración Aduanera"),
    ("CONT-GEN", "Contaduría General"),
    ("TEC-GRA", "Técnico en Aplicaciones y Diseño Gráfico"),
]

MODALIDADES = [
    ("MODULAR", 3),
    ("SEMESTRAL", 6),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    ahora = datetime.now(BO_TZ)

    insertados_p = 0
    omitidos_p = 0
    for codigo, nombre in PROGRAMAS:
        cur.execute('SELECT COUNT(*) FROM programas WHERE "codigo" = %s', (codigo,))
        if cur.fetchone()[0] > 0:
            omitidos_p += 1
            continue
        cur.execute(
            'INSERT INTO programas ("codigo","nombre","estado","creadoEn","actualizadoEn") VALUES (%s,%s,true,%s,%s)',
            (codigo, nombre, ahora, ahora)
        )
        insertados_p += 1

    insertados_m = 0
    omitidos_m = 0
    for nombre, duracion in MODALIDADES:
        cur.execute('SELECT COUNT(*) FROM modalidades WHERE "nombre" = %s', (nombre,))
        if cur.fetchone()[0] > 0:
            omitidos_m += 1
            continue
        cur.execute(
            'INSERT INTO modalidades ("nombre","duracionMeses","estado","creadoEn","actualizadoEn") VALUES (%s,%s,true,%s,%s)',
            (nombre, duracion, ahora, ahora)
        )
        insertados_m += 1

    conn.commit()
    print(f"[OK] [programas] insertados: {insertados_p} | omitidos: {omitidos_p} | errores: 0")
    print(f"[OK] [modalidades] insertados: {insertados_m} | omitidos: {omitidos_m} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [programas_modalidades] ERROR: {e}")
finally:
    if conn: conn.close()
