import Box from "@mui/material/Box";

type Props = {
  variante?: "neutral" | "celebrando" | "pensativo";
  ancho?: number;
  sx?: object;
};

export function Mascota({ variante = "neutral", ancho = 110, sx }: Props) {
  const archivo = {
    neutral: "mascota-neutral",
    celebrando: "mascota-celebrando",
    pensativo: "mascota-pensativo",
  }[variante];
  return (
    <Box
      component="img"
      className="pixel"
      src={`/img/${archivo}.png`}
      alt=""
      width={ancho}
      height={ancho}
      sx={{ display: "block", pointerEvents: "none", ...sx }}
    />
  );
}
