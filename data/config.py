import os
import re
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL no encontrada en archivo .env")

DATABASE_URL = re.sub(r'\?.*$', '', DATABASE_URL)
