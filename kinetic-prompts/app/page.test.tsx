import { render, screen, within } from "@testing-library/react";
import type { ElementType } from "react";
import { expect, test, vi } from "vitest";

import { UIProviders } from "@/components/ui/providers";
import { APARTADOS } from "@/lib/apartados";

import Home from "./page";

// <Link> pinta el mismo <a> que un enlace normal: el doble usa el <Link> real y marca los enlaces que pasan por él.
vi.mock("next/link", async (importOriginal) => {
  const { createElement } = await import("react");
  const { default: Link } = await importOriginal<{ default: ElementType }>();
  return { default: (props: object) => createElement(Link, { ...props, "data-next-link": "" }) };
});

test("el inicio presenta la app, enlaza la galería, el constructor y las webs destacadas y muestra todos los apartados", () => {
  render(
    <UIProviders>
      <Home />
    </UIProviders>,
  );
  expect(screen.getByRole("heading", { level: 1, name: /Webs que se mueven como cine\./ })).toBeDefined();
  expect(screen.getAllByRole("link", { name: /Kinetic Prompts/ }).length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: /Crear mi web/ }).getAttribute("href")).toBe("/crear");
  expect(
    screen
      .getAllByRole("link", { name: /biblioteca/i })
      .some((a) => a.getAttribute("href") === "/animaciones"),
  ).toBe(true);
  for (const a of APARTADOS) expect(screen.getAllByText(a.label).length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: /Corvo/ }).getAttribute("target")).toBe("_blank");
  expect(screen.getByRole("button", { name: "Menú" })).toBeDefined();
});

test("en «Lo más destacado», las webs premium van con un <a> normal a otra pestaña y las piezas, con <Link>", () => {
  render(
    <UIProviders>
      <Home />
    </UIProviders>,
  );
  const rejilla = within(screen.getByRole("region", { name: "Lo más destacado" })).getByRole("list");
  const enlaces = within(rejilla).getAllByRole("link");
  // Las demos son archivos estáticos de public/contenido: con <Link>, Next las precargaría como rutas de la app (RSC).
  const demos = enlaces.filter((a) => a.getAttribute("href")?.startsWith("/contenido/"));
  expect(demos.length).toBeGreaterThan(0);
  for (const a of demos) {
    expect(a.hasAttribute("data-next-link")).toBe(false);
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener");
    expect(a.textContent).toContain("(se abre en una pestaña nueva)");
  }
  const piezas = enlaces.filter((a) => a.getAttribute("href")?.startsWith("/animaciones#"));
  expect(piezas.length).toBeGreaterThan(0);
  for (const a of piezas) {
    expect(a.hasAttribute("data-next-link")).toBe(true);
    expect(a.hasAttribute("target")).toBe(false);
  }
});
