import Box from "@mui/material/Box";
import { SOLO_LECTORES } from "../theme/accesibilidad";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import { useEffect, useState } from "react";
import { CATEGORIAS, formatoPesos, type Categoria } from "../dominio/dinero";
import type { Montos } from "../dominio/reparto";
import { T } from "../textos";
import { C, COLOR_CATEGORIA } from "../theme/tokens";

type Props = { total: number; salario: number; porCategoria: Partial<Montos> };

export function SalaryMeter({ total, salario, porCategoria }: Props) {
  const falta = salario - total;
  const exacto = falta === 0;
  const sobra = falta < 0;
  const denominador = Math.max(total, salario) || 1;
  const resumen = exacto
    ? T.reto.cuadra
    : sobra
      ? `${T.reto.sobran} ${formatoPesos(-falta)}`
      : `${T.reto.faltan} ${formatoPesos(falta)}`;

  const [anuncio, setAnuncio] = useState("");
  useEffect(() => {
    const id = setTimeout(
      () =>
        setAnuncio(
          `${T.reto.repartido} ${formatoPesos(total)} ${T.reto.de} ${formatoPesos(salario)}. ${resumen}`,
        ),
      700,
    );
    return () => clearTimeout(id);
  }, [total, salario, resumen]);

  return (
    <Box
      data-testid="medidor"
      sx={{
        border: `2px solid ${C.borde}`,
        borderRadius: "12px",
        bgcolor: "rgba(18,15,48,.7)",
        p: { xs: 1.5, md: 2 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
          flexWrap: "wrap",
          mb: 1.25,
        }}
      >
        <Box
          sx={{ fontSize: { xs: "1rem", md: "1.25rem" } }}
          data-testid="medidor-repartido"
        >
          {T.reto.repartido} <b>{formatoPesos(total)}</b> {T.reto.de}{" "}
          {formatoPesos(salario)}
        </Box>
        <Box
          data-testid="medidor-faltan"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            fontWeight: 800,
            fontSize: { xs: "1rem", md: "1.125rem" },
            color: sobra ? "#FFB4B7" : C.blanco,
          }}
        >
          {exacto
            ? `${T.reto.faltan} ${formatoPesos(0)}`
            : sobra
              ? `${T.reto.sobran} ${formatoPesos(-falta)}`
              : `${T.reto.faltan} ${formatoPesos(falta)}`}
          {exacto && (
            <CheckCircleIcon
              aria-hidden
              sx={{ color: C.exito, fontSize: 28 }}
            />
          )}
          {sobra && (
            <ErrorIcon aria-hidden sx={{ color: C.error, fontSize: 28 }} />
          )}
        </Box>
      </Box>
      <Box
        aria-hidden
        sx={{
          display: "flex",
          height: 18,
          borderRadius: "9px",
          overflow: "hidden",
          bgcolor: "rgba(169,150,255,.18)",
        }}
      >
        {CATEGORIAS.map((c: Categoria) => {
          const v = porCategoria[c] ?? 0;
          return v > 0 ? (
            <Box
              key={c}
              sx={{
                width: `${(v / denominador) * 100}%`,
                bgcolor: COLOR_CATEGORIA[c],
                transition: "width .2s",
              }}
            />
          ) : null;
        })}
      </Box>
      <Box role="status" aria-live="polite" sx={SOLO_LECTORES}>
        {anuncio}
      </Box>
    </Box>
  );
}
