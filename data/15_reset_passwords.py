import psycopg2
import bcrypt
from config import DATABASE_URL

DEFAULT_PASSWORD = "Itcedu123*"

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    pass_hash = bcrypt.hashpw(DEFAULT_PASSWORD.encode('utf-8'), bcrypt.gensalt(10)).decode('utf-8')

    cur.execute('SELECT COUNT(*) FROM usuarios')
    total = cur.fetchone()[0]

    cur.execute('UPDATE usuarios SET "contrasena" = %s, "actualizadoEn" = NOW()', (pass_hash,))
    actualizados = cur.rowcount
    conn.commit()

    cur.close()
    conn.close()
    print(f"[OK] [reset_passwords] actualizados: {actualizados} / {total} usuarios | password: {DEFAULT_PASSWORD}")

if __name__ == "__main__":
    main()
