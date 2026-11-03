-- CreateTable
CREATE TABLE "app_notificaciones" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "mensaje" TEXT NOT NULL,
    "nivel" VARCHAR(10) NOT NULL DEFAULT 'info',
    "datos" JSONB,
    "leidoEn" TIMESTAMPTZ(6),
    "eliminadoEn" TIMESTAMPTZ(6),
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "app_notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "app_notificaciones_estudianteId_creadoEn_idx" ON "app_notificaciones"("estudianteId", "creadoEn" DESC);

-- CreateIndex
CREATE INDEX "app_notificaciones_estudianteId_eliminadoEn_idx" ON "app_notificaciones"("estudianteId", "eliminadoEn");

-- AddForeignKey
ALTER TABLE "app_notificaciones" ADD CONSTRAINT "app_notificaciones_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
