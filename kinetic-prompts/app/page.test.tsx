import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { UIProviders } from "@/components/ui/providers";
import { APARTADOS } from "@/lib/apartados";

import Home from "./page";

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
