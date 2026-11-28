import Button, { type ButtonProps } from "@mui/material/Button";
import { forwardRef } from "react";
import { C, PIXEL_CORTE } from "../theme/tokens";

const p = `${PIXEL_CORTE}px`;
const corte = `polygon(0 ${p}, ${p} ${p}, ${p} 0, calc(100% - ${p}) 0, calc(100% - ${p}) ${p}, 100% ${p}, 100% calc(100% - ${p}), calc(100% - ${p}) calc(100% - ${p}), calc(100% - ${p}) 100%, ${p} 100%, ${p} calc(100% - ${p}), 0 calc(100% - ${p}))`;

type Props = ButtonProps & {
  variante?: "primario" | "secundario";
  to?: string;
};

export const PixelButton = forwardRef<HTMLButtonElement, Props>(
  function PixelButton({ variante = "primario", sx, ...resto }, ref) {
    const primario = variante === "primario";
    return (
      <Button
        ref={ref}
        {...resto}
        sx={{
          minHeight: 48,
          minWidth: 44,
          px: 3,
          py: 1,
          color: C.blanco,
          borderRadius: primario ? 0 : "8px",
          ...(primario
            ? {
                bgcolor: C.morado,
                clipPath: corte,
                backgroundImage:
                  "linear-gradient(180deg, rgba(255,255,255,.18) 0, rgba(255,255,255,0) 40%)",
                "&:hover": { bgcolor: "#7C60FF" },
                "&:focus-visible": {
                  clipPath: "none",
                  borderRadius: "6px",
                  outline: `3px solid ${C.turquesa}`,
                  outlineOffset: 3,
                },
                "&.Mui-disabled": {
                  bgcolor: "#4a3da0",
                  color: "rgba(255,255,255,.7)",
                },
              }
            : {
                border: `2px solid ${C.morado}`,
                bgcolor: "rgba(26,23,62,.6)",
                "&:hover": {
                  bgcolor: "rgba(108,77,255,.2)",
                  border: `2px solid ${C.morado}`,
                },
                "&.Mui-disabled": {
                  color: "rgba(255,255,255,.5)",
                  border: `2px solid rgba(108,77,255,.5)`,
                },
              }),
          ...(sx as object),
        }}
      />
    );
  },
);
