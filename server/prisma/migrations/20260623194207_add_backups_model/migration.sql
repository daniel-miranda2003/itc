-- CreateTable
CREATE TABLE "backups" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nombre" VARCHAR(255) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "tamano" BIGINT NOT NULL DEFAULT 0,
    "ruta" VARCHAR(500) NOT NULL,
    "comprimido" BOOLEAN NOT NULL DEFAULT true,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
    "errorMensaje" TEXT,
    "tablas" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,
    "creadoPor" UUID,

    CONSTRAINT "backups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "backups_creadoEn_idx" ON "backups"("creadoEn");

-- AddForeignKey
ALTER TABLE "backups" ADD CONSTRAINT "backups_creadoPor_fkey" FOREIGN KEY ("creadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
