import Box from "@mui/material/Box";
import { T } from "../textos";
import { C } from "../theme/tokens";

const SEGMENTOS = 10;

export function XpBar({
  xp,
  ancho = "100%",
  sx,
}: {
  xp: number;
  ancho?: number | string;
  sx?: object;
}) {
  const llenos = Math.floor(
    (Math.min(xp, 500) / 500) * SEGMENTOS + (xp > 0 ? 0.0001 : 0),
  );
  const parcial = xp > 0 && llenos === 0 ? 1 : 0;
  return (
    <Box
      role="progressbar"
      aria-label={T.barra.progresoXp}
      aria-valuemin={0}
      aria-valuemax={500}
      aria-valuenow={xp}
      aria-valuetext={T.barra.xp(xp)}
      sx={{
        display: "flex",
        gap: "2px",
        height: 12,
        width: ancho,
        p: "2px",
        borderRadius: "8px",
        border: `2px solid ${C.morado}`,
        bgcolor: "#120F30",
        ...sx,
      }}
    >
      {Array.from({ length: SEGMENTOS }, (_, i) => (
        <Box
          key={i}
          sx={{
            flex: 1,
            borderRadius: "1px",
            bgcolor:
              i < llenos || (parcial && i === 0)
                ? C.turquesa
                : "rgba(169,150,255,.22)",
          }}
        />
      ))}
    </Box>
  );
}
