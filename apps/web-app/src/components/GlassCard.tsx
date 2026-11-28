import Box, { type BoxProps } from "@mui/material/Box";
import { C } from "../theme/tokens";

export function GlassCard({ sx, children, ...resto }: BoxProps) {
  return (
    <Box
      {...resto}
      sx={{
        position: "relative",
        bgcolor: "rgba(26,23,62,.88)",
        border: `2px solid ${C.borde}`,
        borderRadius: "14px",
        boxShadow:
          "0 0 0 1px rgba(169,150,255,.18) inset, 0 8px 28px rgba(8,6,30,.55), 0 0 22px rgba(108,77,255,.22)",
        backdropFilter: "blur(6px)",
        ...(sx as object),
      }}
    >
      {children}
    </Box>
  );
}
