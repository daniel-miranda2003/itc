FROM python:3.13-slim

WORKDIR /app

RUN apt-get update -qq && apt-get install -y -qq gcc g++ libpq-dev && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Connection settings come from the environment (see docker-compose.yml).
ENV RABBITMQ_QUEUE="predicciones.actualizadas"

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
