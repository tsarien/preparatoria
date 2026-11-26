-- Esquema inicial de preparatorIA (Semana 04 · Modelo de datos).
-- Seis tablas: usuarios, autorizaciones, personajes, repartos, reparto_montos y movimientos.
-- Las reglas que cruzan varias filas (los cinco montos suman el salario, un reto no paga dos
-- veces) las aplica el core service; aquí van las que la base puede garantizar sola.

-- 1. usuarios: quién ingresa a la aplicación. En el MVP solo hay estudiantes.
CREATE TABLE usuarios (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre            varchar(80)  NOT NULL CHECK (btrim(nombre) <> ''),
  correo            varchar(120) NOT NULL UNIQUE CHECK (correo = lower(correo)),
  contrasena_hash   varchar(255) NOT NULL,
  fecha_nacimiento  date         NOT NULL,
  rol               varchar(20)  NOT NULL DEFAULT 'ESTUDIANTE' CHECK (rol IN ('ESTUDIANTE')),
  consentimiento_en timestamptz  NOT NULL,
  activo            boolean      NOT NULL DEFAULT true,
  creado_en         timestamptz  NOT NULL DEFAULT now()
);
COMMENT ON TABLE usuarios IS 'Quién ingresa a la aplicación. Los usuarios no se borran: se desactivan con activo.';

-- 2. autorizaciones: la solicitud al acudiente. Existe solo para quien es menor de 18 años.
CREATE TABLE autorizaciones (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id       integer      NOT NULL UNIQUE REFERENCES usuarios (id),
  correo_acudiente varchar(120) NOT NULL,
  token_hash       varchar(64)  NOT NULL UNIQUE,
  estado           varchar(12)  NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'APROBADA', 'RECHAZADA')),
  solicitada_en    timestamptz  NOT NULL DEFAULT now(),
  decidida_en      timestamptz,
  -- decidida_en va vacía mientras esté PENDIENTE y se llena al decidir.
  CHECK ((estado = 'PENDIENTE') = (decidida_en IS NULL))
);
COMMENT ON TABLE autorizaciones IS 'Solicitud al acudiente de un estudiante menor de 18 años y su decisión.';

-- 3. personajes: "Mi Vida Simulada". La billetera no es un campo: se calcula con los movimientos.
CREATE TABLE personajes (
  id                   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id           integer     NOT NULL UNIQUE REFERENCES usuarios (id),
  salario_simulado     integer     NOT NULL DEFAULT 1200000 CHECK (salario_simulado > 0),
  xp_total             integer     NOT NULL DEFAULT 0 CHECK (xp_total >= 0),
  nivel                integer     NOT NULL DEFAULT 1 CHECK (nivel >= 1),
  aviso_practica_visto boolean     NOT NULL DEFAULT false,
  creado_en            timestamptz NOT NULL DEFAULT now(),
  -- nivel = parte entera de (xp_total / 500) + 1
  CHECK (nivel = xp_total / 500 + 1)
);
COMMENT ON TABLE personajes IS 'Personaje del estudiante: salario simulado, XP total y nivel.';

-- 4. repartos: la decisión del estudiante en el reto "Distribuye tu primer salario".
CREATE TABLE repartos (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  personaje_id integer     NOT NULL UNIQUE REFERENCES personajes (id),
  estado       varchar(10) NOT NULL DEFAULT 'ENVIADO' CHECK (estado IN ('ENVIADO', 'CALCULADO')),
  puntaje      integer     CHECK (puntaje >= 0),
  xp_ganado    integer     CHECK (xp_ganado >= 0),
  enviado_en   timestamptz NOT NULL DEFAULT now(),
  calculado_en timestamptz,
  -- ENVIADO: decisión guardada, sin resultado. CALCULADO: puntaje, XP y fecha de cálculo completos.
  CHECK (
    (estado = 'ENVIADO' AND puntaje IS NULL AND xp_ganado IS NULL AND calculado_en IS NULL)
    OR (estado = 'CALCULADO' AND puntaje IS NOT NULL AND xp_ganado IS NOT NULL AND calculado_en IS NOT NULL)
  )
);
COMMENT ON TABLE repartos IS 'Reparto del salario en el reto. Uno por personaje: el MVP tiene un solo reto.';

-- 5. reparto_montos: cuánto asignó el estudiante a cada categoría (cinco filas por reparto).
CREATE TABLE reparto_montos (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reparto_id integer     NOT NULL REFERENCES repartos (id),
  categoria  varchar(12) NOT NULL CHECK (categoria IN ('VIVIENDA', 'COMIDA', 'TRANSPORTE', 'AHORRO', 'OCIO')),
  monto      integer     NOT NULL CHECK (monto >= 0),
  UNIQUE (reparto_id, categoria)
);
COMMENT ON TABLE reparto_montos IS 'Monto por categoría de un reparto. La suma de los cinco la verifica el core.';

-- 6. movimientos: lo que cambió en la billetera.
CREATE TABLE movimientos (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  personaje_id integer     NOT NULL REFERENCES personajes (id),
  reparto_id   integer     REFERENCES repartos (id),
  categoria    varchar(12) NOT NULL CHECK (categoria IN ('SALARIO', 'VIVIENDA', 'COMIDA', 'TRANSPORTE', 'AHORRO', 'OCIO')),
  tipo         varchar(7)  NOT NULL CHECK (tipo IN ('INGRESO', 'GASTO')),
  descripcion  varchar(60) NOT NULL,
  monto        integer     NOT NULL CHECK (monto > 0),
  fecha        timestamptz NOT NULL DEFAULT now(),
  -- SALARIO es INGRESO; las demás categorías son GASTO.
  CHECK ((categoria = 'SALARIO') = (tipo = 'INGRESO')),
  UNIQUE (reparto_id, categoria)
);
COMMENT ON TABLE movimientos IS 'Ingresos y gastos de la billetera. Una categoría con $0 no genera movimiento.';

-- Índice para listar rápido los movimientos de un personaje.
CREATE INDEX movimientos_personaje_id_idx ON movimientos (personaje_id);
