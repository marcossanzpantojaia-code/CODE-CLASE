import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { UIProviders } from "@/components/ui/providers";
import { APARTADOS } from "@/lib/apartados";

import Home from "./page";

test("el inicio presenta la app, enlaza la galería y el constructor y muestra todos los apartados", () => {
  render(
    <UIProviders>
      <Home />
    </UIProviders>,
  );
  expect(screen.getByRole("heading", { level: 1, name: "KINETIC PROMPTS." })).toBeDefined();
  expect(screen.getAllByRole("link", { name: /Kinetic Prompts/ }).length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: /Crear mi web/ }).getAttribute("href")).toBe("/crear");
  expect(
    screen
      .getAllByRole("link", { name: /biblioteca/i })
      .some((a) => a.getAttribute("href") === "/animaciones"),
  ).toBe(true);
  for (const a of APARTADOS) expect(screen.getAllByText(a.label).length).toBeGreaterThan(0);
});
