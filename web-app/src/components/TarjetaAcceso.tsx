import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { GlassCard } from "./GlassCard";
import { Mascota } from "./Mascota";

type Props = {
  children: ReactNode;
  ancho?: number;
  logo?: boolean;
  mascota?: "neutral" | "celebrando" | "pensativo";
  "aria-labelledby"?: string;
};

export function TarjetaAcceso({
  children,
  ancho = 460,
  logo = true,
  mascota = "neutral",
  ...resto
}: Props) {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        maxWidth: ancho,
        mt: { xs: 7, md: 8 },
      }}
    >
      <Mascota
        variante={mascota}
        ancho={132}
        sx={{
          position: "absolute",
          right: { xs: 6, md: 14 },
          top: { xs: -78, md: -88 },
          zIndex: 2,
        }}
      />
      <GlassCard
        component="section"
        aria-labelledby={resto["aria-labelledby"]}
        sx={{ p: { xs: 2.5, md: 4 }, zIndex: 1 }}
      >
        {logo && (
          <Box sx={{ display: "flex", justifyContent: "flex-start", mb: 1 }}>
            <Box
              component="img"
              src="/img/logo-stacked.png"
              alt="preparatorIA"
              sx={{ width: { xs: 112, md: 176 }, height: "auto" }}
            />
          </Box>
        )}
        {children}
      </GlassCard>
    </Box>
  );
}
