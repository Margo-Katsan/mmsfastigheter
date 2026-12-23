import { describe, expect, it } from "vitest";

import { formatArea } from "@/lib/formatters";

describe("formatArea", () => {
  it("formats a small property area", () => {
    expect(formatArea(350)).toBe("350 m²");
  });

  it("formats zero correctly", () => {
    expect(formatArea(0)).toBe("0 m²");
  });

  it("formats thousands using Swedish locale", () => {
    expect(formatArea(19000)).toBe(
      "19\u00A0000 m²"
    );
  });

  it("formats large property areas", () => {
    expect(formatArea(80000)).toBe(
      "80\u00A0000 m²"
    );
  });

  it("uses a decimal comma", () => {
    expect(formatArea(125.5)).toBe(
      "125,5 m²"
    );
  });
});