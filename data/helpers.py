import random
import re
import bcrypt
from datetime import datetime, timezone, timedelta

BO_TZ = timezone(timedelta(hours=-4))

APELLIDOS_PATERNO = [
    "Mamani", "Quispe", "Huanca", "Choque", "Condori", "Flores", "Lima",
    "Gutierrez", "Mendoza", "Cruz", "Vargas", "Ramos", "Vega", "Reyes",
    "Torrez", "Miranda", "Romero", "Salazar", "Morales", "Alvarado",
    "Marca", "Apaza", "Colque", "Poma", "Ticona", "Hancco", "Tola",
    "Calisaya", "Yujra", "Laime", "Patzi", "Inka", "Copa", "Cori",
    "Soria", "Villca", "Hilari", "Chipana", "Alanoca", "Macedo",
    "Gonzales", "Perez", "Garcia", "Rodriguez", "Martinez", "Lopez",
    "Sanchez", "Herrera", "Medina", "Rojas", "Castro", "Suarez",
    "Bernal", "Arias", "Paredes", "Molina", "Aguilar", "Espinoza",
    "Fernandez", "Ortega", "Delgado", "Nunez", "Rivero", "Campos",
    "Ajata", "Canqui", "Catari", "Chambi", "Quisbert", "Limachi",
    "Huayhua", "Chuquimia", "Churata", "Callisaya", "Yapura", "Pinto",
    "Navia", "Veizaga", "Aliaga", "Balderrama", "Canaviri", "Zenteno",
]

APELLIDOS_MATERNO = [
    "Humerez", "Machaca", "Vila", "Perez", "Garcia", "Gonzales",
    "Quispe", "Mamani", "Flores", "Condori", "Cruz", "Vargas",
    "Torrez", "Romero", "Salazar", "Miranda", "Morales", "Ramos",
    "Gutierrez", "Mendoza", "Apaza", "Colque", "Ticona", "Copa",
    "Laime", "Villca", "Chipana", "Soria", "Hilari", "Calisaya",
    "Lopez", "Sanchez", "Herrera", "Medina", "Rojas", "Castro",
    "Bernal", "Arias", "Paredes", "Molina", "Aguilar", "Espinoza",
    "Fernandez", "Ortega", "Delgado", "Nunez", "Rivero", "Campos",
    "Canqui", "Catari", "Chambi", "Quisbert", "Limachi", "Huayhua",
    "Chuquimia", "Callisaya", "Yapura", "Pinto", "Navia", "Zenteno",
    "Marca", "Poma", "Hancco", "Yujra", "Patzi", "Alanoca", "Macedo",
]

NOMBRES_MASCULINOS = [
    "Juan Carlos", "Luis Daniel", "Marco Antonio", "Carlos Eduardo",
    "Diego Alejandro", "Fernando Jose", "Oscar David", "Roberto Miguel",
    "Javier Andres", "Pablo Cesar", "Ricardo Ivan", "Sergio Alberto",
    "Gabriel Nicolas", "Adrian Rene", "Ivan Marcelo", "Rodrigo Sebastian",
    "Miguel Angel", "Christian Paul", "Alex Omar", "Elvis Rolando",
    "Ruben Dario", "Freddy Walter", "Johnny Raul", "Boris Vladimir",
    "Erick Daniel", "Kevin Andres", "Bryan Joel", "Jhon Peter",
    "David Emmanuel", "Cristian Rene", "Ronald Enrique", "Edwin Tito",
    "Armando Felix", "Nestor Hugo", "Rene Fabian", "Walter Guido",
    "Dante Rodrigo", "Aldair Joel", "Brayan Misael", "Nilton Franz",
    "Mauricio Alejandro", "Alfredo Gonzalo", "Reynaldo Omar", "Gino Raul",
    "Saul Ernesto", "Zenon Primitivo", "Zenobio Aurelio", "Filemon Justino",
]

NOMBRES_FEMENINOS = [
    "Maria Elena", "Ana Lucia", "Diana Valezka", "Sandra Patricia",
    "Carla Beatriz", "Monica Alejandra", "Paola Andrea", "Laura Cristina",
    "Jessica Vanessa", "Veronica Isabel", "Claudia Fernanda", "Rosa Angela",
    "Silvia Lorena", "Martha Cecilia", "Gloria Esperanza", "Nora Elizabeth",
    "Carmen Lidia", "Fatima Alejandra", "Adriana Marcela", "Viviana Ruth",
    "Daniela Estefania", "Stefania Nicole", "Camila Belen", "Vania Sofia",
    "Natalia Pamela", "Andrea Carolina", "Gabriela Alejandra", "Valeria Paz",
    "Milenka Rossana", "Wendy Pamela", "Evelin Roxana", "Lidia Esperanza",
    "Graciela Noemi", "Yolanda Perpetua", "Beatriz Dolores", "Celia Amparo",
    "Hilda Margarita", "Irene Perpetua", "Jackeline Marisol", "Karen Noemi",
    "Lissette Alejandra", "Marlene Sonia", "Nancy Patricia", "Orfa Luz",
    "Priscila Anahi", "Soraya Montserrat", "Tania Rebeca", "Ursula Ingrid",
]

CIUDADES_ESTUDIANTES = (
    ["La Paz"] * 60 + ["El Alto"] * 37 +
    ["Cochabamba", "Oruro", "Santa Cruz"]
)

CIUDADES_DOCENTES = [
    "La Paz", "La Paz", "La Paz", "El Alto", "La Paz",
    "La Paz", "El Alto", "La Paz", "Cochabamba", "La Paz",
]


def quitar_tildes(texto: str) -> str:
    reemplazos = {
        'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u',
        'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U',
        'ñ': 'n', 'Ñ': 'N',
    }
    for origen, destino in reemplazos.items():
        texto = texto.replace(origen, destino)
    return texto


def generar_ci_unico(usados: set) -> str:
    while True:
        ci = str(random.randint(8000000, 15999999))
        if ci not in usados:
            usados.add(ci)
            return ci


def generar_telefono() -> str:
    return str(random.randint(60000000, 79999999))


def generar_correo_docente_unico(nombre: str, apellido: str, usados: set) -> str:
    base_nombre = quitar_tildes(nombre.split()[0].lower())
    base_apellido = quitar_tildes(apellido.lower())
    base = f"{base_nombre}.{base_apellido}"
    base_correo = f"{base_nombre}.{base_apellido}@itc.edu.bo"
    if base_correo not in usados:
        usados.add(base_correo)
        return base_correo
    contador = 2
    while True:
        candidato = f"{base_nombre}.{base_apellido}{contador}@itc.edu.bo"
        if candidato not in usados:
            usados.add(candidato)
            return candidato
        contador += 1


def generar_correo_estudiante_unico(nombre: str, apellido: str, usados: set) -> str:
    base_nombre = quitar_tildes(nombre.split()[0].lower())
    base_apellido = quitar_tildes(apellido.lower())
    base = f"{base_nombre}.{base_apellido}"
    for sufijo in range(1, 100):
        candidato = f"{base}{sufijo:02d}@gmail.com"
        if candidato not in usados:
            if random.random() < 0.05:
                return None
            usados.add(candidato)
            return candidato
    return None


def hash_password(texto: str) -> str:
    return bcrypt.hashpw(texto.encode('utf-8'), bcrypt.gensalt(10)).decode('utf-8')


def nombre_aleatorio(genero: str) -> str:
    if genero == "MASCULINO":
        return random.choice(NOMBRES_MASCULINOS)
    elif genero == "FEMENINO":
        return random.choice(NOMBRES_FEMENINOS)
    else:
        return random.choice(NOMBRES_MASCULINOS + NOMBRES_FEMENINOS)


def apellido_paterno_aleatorio() -> str:
    return random.choice(APELLIDOS_PATERNO)


def apellido_materno_aleatorio() -> str:
    return random.choice(APELLIDOS_MATERNO)


def fecha_random_entre(inicio: datetime, fin: datetime) -> datetime:
    delta = fin - inicio
    segundos = int(delta.total_seconds())
    if segundos <= 0:
        return inicio.replace(tzinfo=BO_TZ)
    aleatorio = random.randint(0, segundos)
    return (inicio + timedelta(seconds=aleatorio)).replace(tzinfo=BO_TZ)
