import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type { ReactNode } from "react";
import { C } from "../theme/tokens";

type Props = {
  tipo: "cargando" | "vacio" | "falla";

  sinTarjeta?: boolean;
  texto: ReactNode;
  accion?: ReactNode;
  extra?: ReactNode;
};

export function StateView({ tipo, texto, accion, extra, sinTarjeta }: Props) {
  const sprite = {
    cargando: "/img/sprites/billetera-carga.png",
    vacio: "/img/sprites/sobre-lupa.png",
    falla: "/img/sprites/mascota-falla.png",
  }[tipo];
  return (
    <Box
      role={tipo === "cargando" ? "status" : undefined}
      aria-busy={tipo === "cargando" || undefined}
      data-testid={`estado-${tipo}`}
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        py: 3,
        px: 2,
        textAlign: "center",
        ...(sinTarjeta
          ? {}
          : {
              bgcolor: "rgba(26,23,62,.88)",
              border: `2px solid ${C.borde}`,
              borderRadius: "14px",
              boxShadow: "0 8px 28px rgba(8,6,30,.55)",
              backdropFilter: "blur(6px)",
            }),
      }}
    >
      {tipo === "cargando" && (
        <Box
          sx={{ width: "100%", maxWidth: 520, display: "grid", gap: 1.25 }}
          aria-hidden
        >
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Skeleton
              variant="rounded"
              width={72}
              height={72}
              sx={{ bgcolor: "rgba(169,150,255,.2)" }}
              animation="wave"
            />
            <Box sx={{ flex: 1 }}>
              <Skeleton
                width="70%"
                height={22}
                sx={{ bgcolor: "rgba(169,150,255,.2)" }}
                animation="wave"
              />
              <Skeleton
                width="45%"
                height={22}
                sx={{ bgcolor: "rgba(169,150,255,.2)" }}
                animation="wave"
              />
            </Box>
          </Box>
          <Skeleton
            variant="rounded"
            height={44}
            sx={{ bgcolor: "rgba(169,150,255,.2)" }}
            animation="wave"
          />
          <Skeleton
            variant="rounded"
            height={96}
            sx={{ bgcolor: "rgba(169,150,255,.2)" }}
            animation="wave"
          />
        </Box>
      )}
      <Box
        component="img"
        className="pixel"
        src={sprite}
        alt=""
        sx={{
          maxWidth: tipo === "falla" ? 320 : 170,
          width: "100%",
          height: "auto",
        }}
      />
      <Box sx={{ fontSize: "1.125rem", fontWeight: 700, maxWidth: 520 }}>
        {texto}
      </Box>
      {extra}
      {accion}
    </Box>
  );
}
