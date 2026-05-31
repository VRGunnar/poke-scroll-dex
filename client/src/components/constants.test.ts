import {
  clampPokemonId,
  formatPokemonId,
  formatPokemonName,
  getTypePalette,
  statWidth,
  MAX_POKEMON_ID,
  MIN_POKEMON_ID,
} from "./constants";
import { describe, expect, it } from "vitest";

describe("constants helpers", () => {
  it("returns fallback palette for unknown types", () => {
    expect(getTypePalette(undefined)).toEqual({
      accent: "#ff3b3b",
      glow: "#ff3b3b88",
    });
    expect(getTypePalette("mystery")).toEqual({
      accent: "#ff3b3b",
      glow: "#ff3b3b88",
    });
  });

  it("formats pokemon name and id", () => {
    expect(formatPokemonName("mr-mime")).toBe("MR MIME");
    expect(formatPokemonId(7)).toBe("#007");
  });

  it("clamps pokemon id to legal range", () => {
    expect(clampPokemonId(0)).toBe(MIN_POKEMON_ID);
    expect(clampPokemonId(1200)).toBe(MAX_POKEMON_ID);
    expect(clampPokemonId(25)).toBe(25);
  });

  it("caps stat bar width at 100%", () => {
    expect(statWidth(255)).toBe("100%");
    expect(statWidth(510)).toBe("100%");
    expect(statWidth(128)).toBe("50.19607843137255%");
  });
});
