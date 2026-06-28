CREATE INDEX IF NOT EXISTS "horarios_curso_aulaId_diaSemana_horaInicio_horaFin_idx"
  ON "horarios_curso"("aulaId", "diaSemana", "horaInicio", "horaFin");

CREATE OR REPLACE FUNCTION fn_horario_tiene_conflicto(
  p_aula_id     UUID,
  p_dia         "DiaSemana",
  p_inicio      VARCHAR(5),
  p_fin         VARCHAR(5),
  p_excluir_id  UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_conflicto BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM horarios_curso hc
    JOIN paralelos p   ON p.id = hc."paraleloId"
    JOIN cursos c      ON c.id = p."cursoId"
    WHERE hc."aulaId" = p_aula_id
      AND hc."diaSemana" = p_dia
      AND p_inicio        < hc."horaFin"
      AND p_fin           > hc."horaInicio"
      AND c.estado        = true
      AND (p_excluir_id IS NULL OR hc.id <> p_excluir_id)
    LIMIT 1
  ) INTO v_conflicto;
  RETURN v_conflicto;
END;
$$;

CREATE OR REPLACE VIEW v_disponibilidad_aulas AS
SELECT
  a.id         AS "aulaId",
  a.codigo     AS "codigoAula",
  a.nombre     AS "nombreAula",
  a.capacidad,
  hc."diaSemana",
  hc."horaInicio",
  hc."horaFin",
  c.id         AS "cursoId",
  c.nombre     AS "nombreCurso",
  p.codigo     AS "codigoParalelo"
FROM aulas a
JOIN horarios_curso hc ON hc."aulaId" = a.id
JOIN paralelos p       ON p.id = hc."paraleloId"
JOIN cursos c          ON c.id = p."cursoId" AND c.estado = true
WHERE a.estado = true;
