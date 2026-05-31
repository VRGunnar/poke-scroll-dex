import { describe, expect, it } from "vitest";
import { formatPokemonMetric } from "./formatMetrics";

describe("formatPokemonMetric", () => {
  it("formats kilograms and meters", () => {
    expect(formatPokemonMetric(69, "kg")).toBe("6.9 kg");
    expect(formatPokemonMetric(17, "m")).toBe("1.7 m");
  });

  it("returns fallback for nullish values", () => {
    expect(formatPokemonMetric(null, "kg")).toBe("?");
    expect(formatPokemonMetric(undefined, "m")).toBe("?");
  });
});
