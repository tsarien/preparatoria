import { createTheme } from "@mui/material/styles";
import { C } from "./tokens";

export const tema = createTheme({
  cssVariables: false,
  palette: {
    mode: "dark",
    primary: { main: C.morado, contrastText: C.blanco },
    secondary: { main: C.naranja, contrastText: C.tinta },
    success: { main: C.exito },
    error: { main: C.error },
    warning: { main: C.naranja },
    info: { main: C.turquesa },
    background: { default: "#0E0B2A", paper: C.panel },
    text: { primary: C.blanco, secondary: C.textoTenue },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily:
      '"Nunito Variable", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    fontSize: 16,
    h1: {
      fontWeight: 800,
      fontSize: "2.5rem",
      lineHeight: 1.1,
      letterSpacing: "-0.01em",
    },
    h2: { fontWeight: 800, fontSize: "1.75rem", lineHeight: 1.15 },
    h3: { fontWeight: 800, fontSize: "1.375rem", lineHeight: 1.2 },
    body1: { fontSize: "1rem" },
    body2: { fontSize: "1rem" },
    button: { fontWeight: 800, textTransform: "none", fontSize: "1.0625rem" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { colorScheme: "dark" },
        body: {
          minHeight: "100vh",
          background: `linear-gradient(rgba(14,11,42,.62), rgba(14,11,42,.76)), url(/img/paisaje-noche.jpg) center bottom / cover fixed no-repeat #0E0B2A`,
        },
        "img.pixel": { imageRendering: "pixelated" },
        "*:focus-visible": {
          outline: `3px solid ${C.turquesa}`,
          outlineOffset: 2,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.01ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.01ms !important",
            scrollBehavior: "auto !important",
          },
        },
        a: { color: C.enlace },
      },
    },
  },
});
