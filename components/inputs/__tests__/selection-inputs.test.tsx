import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Combobox } from "@/components/inputs/combobox";
import { MultiSelect } from "@/components/inputs/multi-select";

describe("selection input validation attributes", () => {
  it("forwards derived aria-invalid to Combobox", () => {
    render(
      <Combobox
        aria-label="Model"
        options={[{ value: "one", label: "One" }]}
        status="error"
      />,
    );
    expect(screen.getByRole("combobox", { name: "Model" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("combobox", { name: "Model" })).toHaveAttribute(
      "aria-haspopup",
      "listbox",
    );
    const modelTrigger = screen.getByRole("combobox", { name: "Model" });
    fireEvent.click(modelTrigger);
    expect(
      screen.getByRole("combobox", { name: "Search options" }),
    ).toBeVisible();
    expect(
      document.getElementById(modelTrigger.getAttribute("aria-controls") ?? ""),
    ).toBe(screen.getByRole("listbox"));
  });

  it("forwards explicit aria-invalid to MultiSelect", () => {
    render(
      <MultiSelect
        aria-label="Scopes"
        aria-invalid={true}
        value={[]}
        onChange={() => {}}
        options={[{ value: "read", label: "Read" }]}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Scopes" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("combobox", { name: "Scopes" })).toHaveAttribute(
      "aria-haspopup",
      "listbox",
    );
    const scopesTrigger = screen.getByRole("combobox", { name: "Scopes" });
    fireEvent.click(scopesTrigger);
    expect(
      screen.getByRole("combobox", { name: "Filter options" }),
    ).toBeVisible();
    expect(
      document.getElementById(scopesTrigger.getAttribute("aria-controls") ?? ""),
    ).toBe(screen.getByRole("listbox"));
  });
});
