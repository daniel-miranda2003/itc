import subprocess
import sys
import time
import os

SCRIPTS = [
    "00_roles_usuarios.py",
    "01_feriados.py",
    "02_programas_modalidades.py",
    "03_periodos_academicos.py",
    "04_docentes_usuarios.py",
    "05_aulas.py",
    "06_estudiantes.py",
    "07_cursos_politicas.py",
    "08_paralelos.py",
    "09_horarios.py",
    "10_matriculas.py",
    "11_actividades.py",
    "12_calificaciones.py",
    "13_asistencias.py",
    "14_permisos_roles.py",
]

def imprimir_tabla(resultados):
    print()
    print(f"{'Script':<40} {'Estado':<10} {'Tiempo':<10}")
    print(f"{'─'*40} {'─'*10} {'─'*10}")
    for nombre, estado, tiempo in resultados:
        estado_str = f"[OK] OK" if estado == 0 else f"[ERR] ERROR ({estado})"
        print(f"{nombre:<40} {estado_str:<10} {tiempo:<10.1f}s")

def main():
    dir_scripts = os.path.dirname(os.path.abspath(__file__))
    os.chdir(dir_scripts)

    if not os.path.exists(".env"):
        if os.path.exists(".env.example"):
            print("[!]  No se encontró archivo .env. Copiando desde .env.example...")
            with open(".env.example", "r") as src:
                with open(".env", "w") as dst:
                    dst.write(src.read())
            print("[!]  Edita el archivo .env con tus credenciales de base de datos antes de ejecutar.")

    resultados = []
    inicio_total = time.time()

    for script in SCRIPTS:
        ruta = os.path.join(dir_scripts, script)
        if not os.path.exists(ruta):
            print(f"\n[ERR] {script} — Archivo no encontrado")
            resultados.append((script, -1, 0))
            continue

        print(f"\n{'='*60}")
        print(f"  Ejecutando: {script}")
        print(f"{'='*60}")

        inicio = time.time()
        try:
            resultado = subprocess.run(
                [sys.executable, ruta],
                capture_output=True, text=True, timeout=7200
            )
            duracion = time.time() - inicio

            if resultado.stdout:
                print(resultado.stdout)
            if resultado.stderr:
                print(resultado.stderr)

            if resultado.returncode != 0:
                print(f"  [!]  {script} falló con código {resultado.returncode}")
                while True:
                    resp = input(f"  ¿Continuar con el siguiente script? (s/n): ").strip().lower()
                    if resp in ("s", "si", "sí"):
                        break
                    elif resp in ("n", "no"):
                        print("  Abortando ejecución.")
                        imprimir_tabla(resultados)
                        return

            resultados.append((script, resultado.returncode, duracion))
        except subprocess.TimeoutExpired:
            duracion = time.time() - inicio
            print(f"  [!]  {script} excedió el tiempo límite (7200s)")
            resultados.append((script, -1, duracion))
        except Exception as e:
            duracion = time.time() - inicio
            print(f"  [!]  Error ejecutando {script}: {e}")
            resultados.append((script, -1, duracion))

    duracion_total = time.time() - inicio_total
    print(f"\n{'='*60}")
    print("  RESUMEN FINAL")
    print(f"{'='*60}")
    imprimir_tabla(resultados)
    print(f"\n  Tiempo total: {duracion_total:.1f}s")
    exit_status = any(r[1] != 0 for r in resultados)
    sys.exit(1 if exit_status else 0)

if __name__ == "__main__":
    main()
