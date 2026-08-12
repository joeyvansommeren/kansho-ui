import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeToggle } from "@/components/shell/theme-toggle";

// matchMedia is mocked in vitest.setup to report "no preference" (light system).

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("ThemeToggle tri-state", () => {
  it("defaults to the system preference and resolves to light", () => {
    render(<ThemeToggle />);
    // No stored preference → system; a light system resolves to light, so the
    // document carries no dark class.
    expect(
      screen.getByRole("button", { name: "Switch to light theme" }),
    ).toBeInTheDocument();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("cycles light → dark → system on click", () => {
    window.localStorage.setItem("kansho.theme", "light");
    render(<ThemeToggle />);

    const button = screen.getByRole("button");
    expect(button).toHaveAccessibleName("Switch to dark theme");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Switch to system theme");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem("kansho.theme")).toBe("dark");

    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Switch to light theme");
    // system + light OS → resolves back to light.
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem("kansho.theme")).toBe("system");
  });

  it("migrates a legacy mmf.theme value onto the new key", () => {
    window.localStorage.setItem("mmf.theme", "dark");
    render(<ThemeToggle />);

    // The legacy choice is honoured…
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Switch to system theme" }),
    ).toBeInTheDocument();
    // …and copied onto the new key so the migration only happens once.
    expect(window.localStorage.getItem("kansho.theme")).toBe("dark");
  });
});
