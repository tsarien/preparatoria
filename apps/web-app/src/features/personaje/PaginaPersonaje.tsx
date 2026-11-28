import Box from "@mui/material/Box";
import { SOLO_LECTORES } from "../../theme/accesibilidad";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Link } from "react-router-dom";
import { GlassCard } from "../../components/GlassCard";
import { Mascota } from "../../components/Mascota";
import { MessageAlert } from "../../components/MessageAlert";
import { PixelButton } from "../../components/PixelButton";
import { StateView } from "../../components/StateView";
import { XpBar } from "../../components/XpBar";
import { formatoPesos } from "../../dominio/dinero";
import { T } from "../../textos";
import { C } from "../../theme/tokens";
import { usePersonaje } from "./PersonajeContext";

const BLOQUEADOS = [
  { sprite: "bloq-estafas", nombre: T.personaje.estafas },
  { sprite: "bloq-arriendo", nombre: T.personaje.arriendo },
  { sprite: "bloq-ahorro", nombre: T.personaje.ahorro },
];

function Dato({ icono, titulo, valor, testid, children }: { icono: string; titulo: string; valor?: string; testid?: string; children?: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, border: "1px solid rgba(169,150,255,.35)", borderRadius: "10px", bgcolor: "rgba(18,15,48,.6)", px: 1.5, py: 1 }}>
      <Box component="img" className="pixel" src={icono} alt="" width={40} height={40} sx={{ objectFit: "contain", flexShrink: 0 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ fontSize: "1rem", color: C.textoTenue }}>{titulo}</Box>
        {valor && <Box sx={{ fontWeight: 800, fontSize: "1.375rem" }} data-testid={testid}>{valor}</Box>}
        {children}
      </Box>
    </Box>
  );
}

export function PaginaPersonaje() {
  const { personaje, estado, recargar } = usePersonaje();

  if (estado === "cargando") return <StateView tipo="cargando" texto={T.personaje.cargando} />;
  if (estado === "error" || !personaje)
    return <StateView tipo="falla" texto={T.personaje.errorCarga} accion={<PixelButton variante="secundario" onClick={recargar}>{T.reto.reintentar}</PixelButton>} />;

  const completado = personaje.retoCompletado;

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "330px 1fr" }, gap: { xs: 2, md: 3 }, alignItems: "start" }}>
      <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.25 }}>
        <Box component="img" className="pixel" src="/img/sprites/avatar-cara.png" alt="" width={44} height={44} />
        <Box sx={{ typography: "h3" }}>{T.barra.hola(personaje.nombre)}</Box>
      </Box>

      <GlassCard component="section" aria-labelledby="titulo-personaje" sx={{ p: { xs: 1.75, md: 2.5 } }}>
        <Box component="h1" id="titulo-personaje" sx={{ typography: "h2", mb: 1.5 }}>{T.personaje.titulo}</Box>
        <Box component="img" src="/img/sprites/avatar-escena.png" alt="" sx={{ width: "100%", maxWidth: { xs: 420, md: "none" }, mx: "auto", display: "block", borderRadius: "10px", maxHeight: { xs: 280, md: "none" }, objectFit: "cover", objectPosition: "top" }} />
        <Box sx={{ display: "grid", gap: 1, mt: 1.5 }}>
          <Dato icono="/img/icono-saldo.png" titulo={T.personaje.salario} valor={formatoPesos(personaje.salario)} testid="dato-salario" />
          <Dato icono="/img/sprites/billetera.png" titulo={T.personaje.billetera} valor={formatoPesos(personaje.billetera)} testid="dato-billetera" />
          <Dato icono="/img/sprites/estrella.png" titulo={T.personaje.nivelXp(personaje.nivel, personaje.xpEnNivel)}>
            <XpBar xp={personaje.xpEnNivel} sx={{ mt: 0.75, height: 14 }} />
          </Dato>
        </Box>
      </GlassCard>

      <Box component="section" aria-labelledby="titulo-reto" sx={{ minWidth: 0 }}>
        <Box component="h2" id="titulo-reto" sx={{ typography: "h1", fontSize: { xs: "1.5rem", md: "2.5rem" }, mb: { xs: 1, md: 1.5 } }}>{T.personaje.tuReto}</Box>
        <GlassCard sx={{ overflow: "visible", mb: 2 }}>
          <Mascota variante="neutral" ancho={104} sx={{ position: "absolute", right: { xs: 12, md: 28 }, top: { xs: -62, md: -76 }, zIndex: 2, display: { xs: "none", sm: "block" } }} />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.15fr 1fr" }, alignItems: "stretch", overflow: "hidden", borderRadius: "12px" }}>
            <Box sx={{ position: "relative", minHeight: { xs: 150, md: 300 } }}>
              <Box component="img" src="/img/sprites/reto-mercado.png" alt="" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              {completado && (
                <Box sx={{ position: "absolute", top: 10, right: 10, display: "flex", alignItems: "center", gap: 0.75, bgcolor: "rgba(14,11,42,.88)", border: `2px solid ${C.exito}`, borderRadius: "999px", px: 1.5, py: 0.5, fontWeight: 800 }} data-testid="insignia-completado">
                  <CheckCircleIcon sx={{ color: C.exito, fontSize: 22 }} aria-hidden /> {T.personaje.completado}
                </Box>
              )}
            </Box>
            <Box sx={{ p: { xs: 2, md: 3 }, display: "flex", flexDirection: "column", justifyContent: "center", gap: 1.5 }}>
              <Box component="h3" sx={{ typography: "h1", fontSize: { xs: "1.5rem", md: "2.125rem" } }}>{T.personaje.retoTitulo}</Box>
              <Box sx={{ fontSize: "1.125rem" }}>{T.personaje.retoTexto}</Box>
              {completado && <MessageAlert tipo="aviso">{T.reto.yaCompletado}</MessageAlert>}
              {completado ? (
                <PixelButton component={Link} to="/app/resultado" endIcon={<ArrowForwardIcon />}>{T.personaje.verResultado}</PixelButton>
              ) : (
                <PixelButton component={Link} to="/app/retos/distribuir-salario" endIcon={<ArrowForwardIcon />}>{T.personaje.empezar}</PixelButton>
              )}
            </Box>
          </Box>
        </GlassCard>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: { xs: 1, md: 2 } }}>
          {BLOQUEADOS.map((b) => (
            <GlassCard key={b.nombre} data-testid="reto-bloqueado" sx={{ p: 1.25, textAlign: "center", display: { xs: "flex", sm: "block" }, alignItems: "center", gap: 1.5 }}>
              <Box component="img" src={`/img/sprites/${b.sprite}.png`} alt="" sx={{ width: { xs: 96, sm: "100%" }, height: { xs: 66, sm: "auto" }, objectFit: "cover", borderRadius: "8px", flexShrink: 0 }} />
              <Box sx={{ textAlign: { xs: "left", sm: "center" }, mt: { sm: 1 } }}>
                <Box sx={{ fontWeight: 800 }}>{b.nombre}</Box>
                <Box sx={{ color: C.textoTenue }}>{T.personaje.proximamente}<Box component="span" sx={SOLO_LECTORES}>, {T.personaje.bloqueado}</Box></Box>
              </Box>
            </GlassCard>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
