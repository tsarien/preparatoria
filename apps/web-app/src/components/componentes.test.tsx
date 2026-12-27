import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { PaginaIngresar } from "../features/auth/PaginaIngresar";
import { TarjetaCategoria } from "../features/reto-salario/TarjetaCategoria";
import { LabeledField } from "./LabeledField";
import { MessageAlert } from "./MessageAlert";
import { SalaryMeter } from "./SalaryMeter";
import { XpBar } from "./XpBar";

describe("SalaryMeter", () => {
  it("con el reparto exacto muestra Faltan $0 y la marca de verificación", () => {
    render(
      <SalaryMeter
        total={1200000}
        salario={1200000}
        porCategoria={{ vivienda: 1200000 }}
      />,
    );
    expect(screen.getByTestId("medidor-repartido")).toHaveTextContent(
      "Repartido $1.200.000 de $1.200.000",
    );
    expect(screen.getByTestId("medidor-faltan")).toHaveTextContent("Faltan $0");
  });
  it("si falta dinero dice cuánto", () => {
    render(<SalaryMeter total={1000000} salario={1200000} porCategoria={{}} />);
    expect(screen.getByTestId("medidor-faltan")).toHaveTextContent(
      "Faltan $200.000",
    );
  });
  it("si sobra dinero dice cuánto", () => {
    render(<SalaryMeter total={1300000} salario={1200000} porCategoria={{}} />);
    expect(screen.getByTestId("medidor-faltan")).toHaveTextContent(
      "Sobran $100.000",
    );
  });
});

describe("TarjetaCategoria", () => {
  it("muestra el porcentaje en vivo y se asocia al campo con su etiqueta", () => {
    render(
      <TarjetaCategoria
        categoria="vivienda"
        valor="450000"
        salario={1200000}
        onChange={() => undefined}
      />,
    );
    expect(screen.getByTestId("pct-vivienda")).toHaveTextContent("37,5 %");
    expect(screen.getByRole("textbox", { name: /Vivienda/ })).toHaveValue(
      "450000",
    );
  });
  it("acepta cualquier texto para poder mostrar el error", async () => {
    let valor = "";
    render(
      <TarjetaCategoria
        categoria="ocio"
        valor=""
        salario={1200000}
        onChange={(v) => (valor = v)}
      />,
    );
    await userEvent.type(screen.getByTestId("input-ocio"), "-5.5");
    expect(valor).toBe("5");
  });
  it("con error lo anuncia y lo vincula con aria-describedby", () => {
    render(
      <TarjetaCategoria
        categoria="vivienda"
        valor="-1"
        error="Escribe un número entero de $0 o más."
        salario={1200000}
        onChange={() => undefined}
      />,
    );
    const campo = screen.getByTestId("input-vivienda");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    const id = campo.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)).toHaveTextContent(
      "Escribe un número entero de $0 o más.",
    );
    expect(screen.getByTestId("pct-vivienda")).toHaveTextContent("—");
  });
});

describe("LabeledField y MessageAlert", () => {
  it("la etiqueta es visible y asociada al campo (no es un placeholder)", () => {
    render(
      <LabeledField
        id="x"
        etiqueta="Correo electrónico"
        ayuda="Ayuda"
        value=""
        onChange={() => undefined}
      />,
    );
    expect(screen.getByLabelText("Correo electrónico")).toBeInTheDocument();
    expect(screen.getByLabelText("Correo electrónico")).not.toHaveAttribute(
      "placeholder",
    );
    expect(
      screen
        .getByLabelText("Correo electrónico")
        .getAttribute("aria-describedby"),
    ).toBe("x-ayuda");
  });
  it("los errores se anuncian como alerta y el éxito como estado", () => {
    render(
      <>
        <MessageAlert tipo="error">Algo falló</MessageAlert>
        <MessageAlert tipo="exito">Todo bien</MessageAlert>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Algo falló");
    expect(screen.getByRole("status")).toHaveTextContent("Todo bien");
  });
});

describe("XpBar", () => {
  it("expone el progreso", () => {
    render(<XpBar xp={60} />);
    const barra = screen.getByRole("progressbar");
    expect(barra).toHaveAttribute("aria-valuenow", "60");
    expect(barra).toHaveAttribute("aria-valuetext", "60 / 500 XP");
  });
});

describe("PaginaIngresar con el core", () => {
  it("dos credenciales incorrectas distintas dan el mismo mensaje genérico", async () => {
    const fetchFalso = vi.spyOn(globalThis, "fetch").mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            codigo: "CREDENCIALES_INCORRECTAS",
            mensaje:
              "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
    );
    try {
      render(
        <MemoryRouter>
          <PaginaIngresar />
        </MemoryRouter>,
      );
      const intentos = [
        ["sofia@ejemplo.test", "otra-clave-0"],
        ["nadie@ejemplo.test", "clave-segura-1"],
      ];
      for (const [i, [correo, clave]] of intentos.entries()) {
        await userEvent.clear(screen.getByLabelText("Correo electrónico"));
        await userEvent.type(screen.getByLabelText("Correo electrónico"), correo);
        await userEvent.clear(
          screen.getByLabelText("Contraseña", { selector: "input" }),
        );
        await userEvent.type(
          screen.getByLabelText("Contraseña", { selector: "input" }),
          clave,
        );
        await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
        await waitFor(() => expect(fetchFalso).toHaveBeenCalledTimes(i + 1));
        await waitFor(() =>
          expect(screen.getByTestId("error-ingresar")).toHaveTextContent(
            "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.",
          ),
        );
      }
      for (const [url] of fetchFalso.mock.calls) {
        expect(String(url)).toMatch(/\/api\/auth\/login$/);
      }
    } finally {
      fetchFalso.mockRestore();
    }
  });
});
