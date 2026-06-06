import psycopg2
from config import DATABASE_URL
from helpers import BO_TZ
from datetime import datetime

PROGRAMA_MODALIDAD = {
    "ADM-EMP": ["MODULAR", "SEMESTRAL"],
    "COM-INT": ["SEMESTRAL"],
    "ADM-ADU": ["SEMESTRAL"],
    "CONT-GEN": ["MODULAR", "SEMESTRAL"],
    "TEC-GRA": ["MODULAR"],
}

CURSOS_POR_PROGRAMA = {
    "ADM-EMP": {
        "MODULAR": [
            ("GESTION DEL TALENTO HUMANO", 500),
            ("MARKETING Y VENTAS", 450),
            ("ADMINISTRACION FINANCIERA", 500),
            ("EMPRENDIMIENTO E INNOVACION", 400),
            ("OFIMATICA EMPRESARIAL", 350),
            ("CONTABILIDAD GERENCIAL", 450),
            ("LIDERAZGO ORGANIZACIONAL", 400),
            ("GESTION DE PROYECTOS", 500),
            ("COMUNICACION CORPORATIVA", 350),
            ("ETICA PROFESIONAL Y RESPONSABILIDAD SOCIAL", 400),
        ],
        "SEMESTRAL": [
            ("ADMINISTRACION DE EMPRESAS I", 800),
            ("ADMINISTRACION DE EMPRESAS II", 800),
            ("GESTION ESTRATEGICA", 850),
            ("FINANZAS CORPORATIVAS", 900),
        ],
    },
    "CONT-GEN": {
        "MODULAR": [
            ("CONTABILIDAD BASICA", 400),
            ("CONTABILIDAD INTERMEDIA", 450),
            ("TRIBUTACION Y FISCALIDAD", 500),
            ("COSTOS Y PRESUPUESTOS", 450),
            ("CONTABILIDAD COMPUTARIZADA", 500),
            ("AUDITORIA FINANCIERA", 500),
            ("CONTABILIDAD DE SOCIEDADES", 450),
            ("MATEMATICAS FINANCIERAS", 400),
            ("LEGISLACION TRIBUTARIA", 450),
            ("CONTABILIA GUBERNAMENTAL", 400),
        ],
        "SEMESTRAL": [
            ("CONTADURIA GENERAL I", 900),
            ("CONTADURIA GENERAL II", 900),
            ("AUDITORIA INTEGRAL", 950),
            ("TRIBUTACION EMPRESARIAL", 850),
        ],
    },
    "COM-INT": {
        "SEMESTRAL": [
            ("COMERCIO EXTERIOR I", 700),
            ("NEGOCIOS INTERNACIONALES", 700),
            ("COMERCIO EXTERIOR II", 700),
            ("LOGISTICA Y TRANSPORTE", 650),
            ("ADMINISTRACION ADUANERA", 750),
            ("DERECHO DEL COMERCIO INTERNACIONAL", 700),
            ("MARKETING INTERNACIONAL", 650),
            ("FINANZAS INTERNACIONALES", 700),
        ],
    },
    "ADM-ADU": {
        "SEMESTRAL": [
            ("ADMINISTRACION ADUANERA I", 750),
            ("DERECHO ADUANERO", 700),
            ("ADMINISTRACION ADUANERA II", 750),
            ("VALORACION ADUANERA", 700),
            ("CLASIFICACION ARANCELARIA", 700),
            ("REGIMENES ADUANEROS", 650),
            ("TRIBUTACION ADUANERA", 700),
            ("COMERCIO EXTERIOR Y ADUANAS", 750),
        ],
    },
    "TEC-GRA": {
        "MODULAR": [
            ("DISEÑO GRAFICO I", 400),
            ("DISEÑO GRAFICO II", 400),
            ("DISEÑO WEB Y MULTIMEDIA", 450),
            ("FOTOGRAFIA DIGITAL", 350),
            ("PRODUCCION AUDIOVISUAL", 500),
            ("ILUSTRACION DIGITAL", 400),
            ("ANIMACION Y MOTION GRAPHICS", 450),
            ("DISEÑO UX/UI", 450),
            ("BRANDING Y DISEÑO CORPORATIVO", 400),
            ("EDICION DE VIDEO", 400),
        ],
    },
}

CURSOS_ING_SIS = [
    ("PROGRAMACION BASICA", 400),
    ("BASE DE DATOS", 400),
    ("REDES Y COMUNICACIONES", 450),
    ("PROGRAMACION WEB", 450),
    ("SEGURIDAD INFORMATICA", 500),
    ("ESTRUCTURA DE DATOS", 450),
    ("INGENIERIA DE SOFTWARE", 500),
    ("SISTEMAS OPERATIVOS", 400),
    ("INTELIGENCIA ARTIFICIAL", 500),
    ("PROGRAMACION MOVIL", 450),
]

conn = None
try:
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    cur.execute('SELECT "id","codigo","nombre" FROM programas')
    programas = {r[1]: {"id": r[0], "nombre": r[2]} for r in cur.fetchall()}

    cur.execute('SELECT "id","nombre" FROM modalidades')
    modalidades = {r[1]: r[0] for r in cur.fetchall()}

    cur.execute('SELECT "id","nombre","fechaInicio" FROM periodos_academicos ORDER BY "fechaInicio"')
    periodos = [(r[0], r[1], r[2]) for r in cur.fetchall()]

    ahora = datetime.now(BO_TZ)
    insertados_cursos = 0
    omitidos_cursos = 0
    insertados_politicas = 0
    omitidos_politicas = 0

    for periodo_id, periodo_nombre, fecha_inicio in periodos:
        es_i = "I-" in periodo_nombre
        es_ii = "II-" in periodo_nombre

        for prog_codigo, mods in PROGRAMA_MODALIDAD.items():
            if prog_codigo not in programas:
                continue
            programa_id = programas[prog_codigo]["id"]

            for modalidad_nombre in mods:
                modalidad_id = modalidades.get(modalidad_nombre)
                if not modalidad_id:
                    continue

                todas_las_materias = CURSOS_POR_PROGRAMA.get(prog_codigo, {}).get(modalidad_nombre, [])

                if modalidad_nombre == "SEMESTRAL":
                    if es_i:
                        materias_periodo = [m for m in todas_las_materias if "II" not in m[0]]
                    else:
                        materias_periodo = [m for m in todas_las_materias if "II" in m[0]]
                    if not materias_periodo:
                        materias_periodo = todas_las_materias[:4]
                else:
                    if not es_i:
                        continue
                    materias_periodo = todas_las_materias

                for curso_nombre, curso_costo in materias_periodo:
                    cur.execute(
                        'SELECT COUNT(*) FROM cursos WHERE "nombre" = %s AND "periodoId" = %s',
                        (curso_nombre, periodo_id)
                    )
                    if cur.fetchone()[0] > 0:
                        omitidos_cursos += 1
                        continue

                    cur.execute(
                        'INSERT INTO cursos ("nombre","costo","fechaInicio","estado","modalidadId","programaId","periodoId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,true,%s,%s,%s,%s,%s) RETURNING "id"',
                        (curso_nombre, curso_costo, fecha_inicio, modalidad_id, programa_id, periodo_id, ahora, ahora)
                    )
                    curso_id = cur.fetchone()[0]
                    insertados_cursos += 1

                    cur.execute(
                        'SELECT COUNT(*) FROM politicas_calificacion WHERE "cursoId" = %s',
                        (curso_id,)
                    )
                    if cur.fetchone()[0] > 0:
                        omitidos_politicas += 1
                    else:
                        cur.execute(
                            'INSERT INTO politicas_calificacion ("cursoId","puntajeMinAprobacion","asistenciaMinPct","creadoEn","actualizadoEn") VALUES (%s,51.00,70.00,%s,%s)',
                            (curso_id, ahora, ahora)
                        )
                        insertados_politicas += 1

        if "ING-SIS" in programas:
            prog_id = programas["ING-SIS"]["id"]
            mod_id = modalidades.get("MODULAR")
            if mod_id:
                for cnombre, ccosto in CURSOS_ING_SIS:
                    cur.execute(
                        'SELECT COUNT(*) FROM cursos WHERE "nombre" = %s AND "periodoId" = %s',
                        (cnombre, periodo_id)
                    )
                    if cur.fetchone()[0] > 0:
                        omitidos_cursos += 1
                        continue

                    cur.execute(
                        'INSERT INTO cursos ("nombre","costo","fechaInicio","estado","modalidadId","programaId","periodoId","creadoEn","actualizadoEn") VALUES (%s,%s,%s,true,%s,%s,%s,%s,%s) RETURNING "id"',
                        (cnombre, ccosto, fecha_inicio, mod_id, prog_id, periodo_id, ahora, ahora)
                    )
                    curso_id = cur.fetchone()[0]
                    insertados_cursos += 1

                    cur.execute(
                        'SELECT COUNT(*) FROM politicas_calificacion WHERE "cursoId" = %s',
                        (curso_id,)
                    )
                    if cur.fetchone()[0] > 0:
                        omitidos_politicas += 1
                    else:
                        cur.execute(
                            'INSERT INTO politicas_calificacion ("cursoId","puntajeMinAprobacion","asistenciaMinPct","creadoEn","actualizadoEn") VALUES (%s,51.00,70.00,%s,%s)',
                            (curso_id, ahora, ahora)
                        )
                        insertados_politicas += 1

    conn.commit()
    print(f"[OK] [cursos] insertados: {insertados_cursos} | omitidos: {omitidos_cursos} | errores: 0")
    print(f"[OK] [politicas_calificacion] insertados: {insertados_politicas} | omitidos: {omitidos_politicas} | errores: 0")
except Exception as e:
    if conn: conn.rollback()
    print(f"[ERR] [cursos_politicas] ERROR: {e}")
finally:
    if conn: conn.close()
