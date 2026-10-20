import Box from "@mui/material/Box";
import { C } from "../theme/tokens";

export function PracticeMoneyNotice({
  texto,
  sx,
}: {
  texto: string | string[];
  sx?: object;
}) {
  const lineas = Array.isArray(texto) ? texto : [texto];
  return (
    <Box
      data-testid="aviso-practica"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        bgcolor: C.naranja,
        color: C.tinta,
        borderRadius: "8px",
        px: 1.75,
        py: 1.25,
        fontWeight: 700,
        ...sx,
      }}
    >
      <Box
        component="img"
        className="pixel"
        src="/img/sprites/billetera.png"
        alt=""
        width={40}
        height={40}
        sx={{ flexShrink: 0 }}
      />
      <Box>
        {lineas.map((l) => (
          <Box key={l}>{l}</Box>
        ))}
      </Box>
    </Box>
  );
}
