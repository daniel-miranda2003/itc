ALTER TABLE "predicciones_riesgo" ADD COLUMN "variables" JSONB;

ALTER TABLE "modelos_iforest"
ADD COLUMN "duracionInferencia" DOUBLE PRECISION,
ADD COLUMN "sincronizadoEn" TIMESTAMP(6) WITH TIME ZONE;
