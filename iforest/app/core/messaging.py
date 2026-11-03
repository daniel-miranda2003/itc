from __future__ import annotations
import json
from datetime import datetime, timezone
import pika
from app.core.config import get_settings

def build_payload(
    version: str,
    contamination: float,
    threshold: float,
    predictions: list[dict],
    duration_seconds: float,
) -> dict:
    return {
        "tipo": "resultado",
        "modeloVersion": version,
        "contaminacion": contamination,
        "umbral": threshold,
        "duracionSegundos": duration_seconds,
        "predicciones": predictions,
        "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
    }

def publish(payload: dict) -> None:
    settings = get_settings()
    params: pika.URLParameters = pika.URLParameters(settings.rabbitmq_url)
    connection: pika.BlockingConnection = pika.BlockingConnection(params)
    try:
        channel = connection.channel()
        channel.queue_declare(queue=settings.rabbitmq_queue, durable=True)
        channel.basic_publish(
            exchange="",
            routing_key=settings.rabbitmq_queue,
            body=json.dumps(payload, default=str),
            properties=pika.BasicProperties(delivery_mode=2),
        )
    finally:
        connection.close()
