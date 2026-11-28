INSERT INTO usuarios (nombre, correo, contrasena_hash, fecha_nacimiento, consentimiento_en)
VALUES ('Usuario', 'usuario@ejemplo.test', 'hash-de-prueba', '2010-05-14', now());

INSERT INTO autorizaciones (usuario_id, correo_acudiente, token_hash, estado, decidida_en)
VALUES (
  (SELECT id FROM usuarios WHERE correo = 'usuario@ejemplo.test'),
  'acudiente@ejemplo.test', 'hash-del-token-de-prueba', 'APROBADA', now()
);

INSERT INTO personajes (usuario_id)
VALUES ((SELECT id FROM usuarios WHERE correo = 'usuario@ejemplo.test'));

INSERT INTO repartos (personaje_id)
SELECT p.id
FROM personajes p
JOIN usuarios u ON u.id = p.usuario_id
WHERE u.correo = 'usuario@ejemplo.test';

INSERT INTO reparto_montos (reparto_id, categoria, monto)
SELECT r.id, m.categoria, m.monto
FROM repartos r
JOIN personajes p ON p.id = r.personaje_id
JOIN usuarios u ON u.id = p.usuario_id
CROSS JOIN (VALUES
  ('VIVIENDA',   450000),
  ('COMIDA',     300000),
  ('TRANSPORTE', 120000),
  ('AHORRO',     200000),
  ('OCIO',       130000)
) AS m (categoria, monto)
WHERE u.correo = 'usuario@ejemplo.test';

UPDATE repartos r
SET estado = 'CALCULADO', puntaje = 60, xp_ganado = 60, calculado_en = now()
FROM personajes p
JOIN usuarios u ON u.id = p.usuario_id
WHERE r.personaje_id = p.id AND u.correo = 'usuario@ejemplo.test';

UPDATE personajes p
SET xp_total = p.xp_total + 60,
    nivel    = (p.xp_total + 60) / 500 + 1
FROM usuarios u
WHERE u.id = p.usuario_id AND u.correo = 'usuario@ejemplo.test';

INSERT INTO movimientos (personaje_id, reparto_id, categoria, tipo, descripcion, monto)
SELECT r.personaje_id, r.id, 'SALARIO', 'INGRESO', 'Ingreso de salario', p.salario_simulado
FROM repartos r
JOIN personajes p ON p.id = r.personaje_id
JOIN usuarios u ON u.id = p.usuario_id
WHERE u.correo = 'usuario@ejemplo.test'
UNION ALL
SELECT r.personaje_id, r.id, rm.categoria, 'GASTO', initcap(rm.categoria), rm.monto
FROM reparto_montos rm
JOIN repartos r ON r.id = rm.reparto_id
JOIN personajes p ON p.id = r.personaje_id
JOIN usuarios u ON u.id = p.usuario_id
WHERE u.correo = 'usuario@ejemplo.test' AND rm.monto > 0;
