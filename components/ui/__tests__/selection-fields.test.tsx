import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CheckboxField } from "@/components/ui/checkbox";
import { RadioField } from "@/components/ui/radio";

describe("selection field accessibility", () => {
  it.each([
    ["checkbox", CheckboxField],
    ["radio", RadioField],
  ] as const)(
    "connects %s descriptions and errors to the invalid control",
    (role, FieldComponent) => {
      render(
        <FieldComponent
          label="Repository access"
          description="Allows reads from this repository."
          message="Choose an access level."
          status="error"
          name="repository-access"
        />,
      );

      const control = screen.getByRole(role, { name: "Repository access" });
      expect(control).toHaveAttribute("aria-invalid", "true");
      const describedBy = control.getAttribute("aria-describedby")?.split(" ");
      expect(describedBy).toHaveLength(2);
      expect(describedBy?.map((id) => document.getElementById(id)?.textContent))
        .toEqual([
          "Allows reads from this repository.",
          "Choose an access level.",
        ]);
    },
  );
});
