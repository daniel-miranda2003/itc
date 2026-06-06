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
    conn.commit()
    print(f"[OK] [programas] insertados: {insertados_p} | omitidos: {omitidos_p} | errores: 0")
    print(f"[OK] [modalidades] insertados: 0 | omitidos: 0 | errores: 0 (ya existen)")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [programas_modalidades] ERROR: {e}")
finally:
    if conn: conn.close()
