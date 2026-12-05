ALTER TABLE personajes DROP COLUMN nivel;
ALTER TABLE personajes ADD COLUMN nivel integer NOT NULL DEFAULT 1 CHECK (nivel >= 1);
UPDATE personajes SET nivel = xp_total / 500 + 1;
ALTER TABLE personajes ADD CONSTRAINT personajes_check CHECK (nivel = xp_total / 500 + 1);
