ALTER TABLE personajes DROP CONSTRAINT personajes_check;
ALTER TABLE personajes DROP COLUMN nivel;
ALTER TABLE personajes ADD COLUMN nivel integer GENERATED ALWAYS AS (xp_total / 500 + 1) STORED;
