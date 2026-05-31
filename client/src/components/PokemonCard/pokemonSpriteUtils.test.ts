import { describe, expect, it } from "vitest";
import { getPokemonSprite, isGifSprite } from "./pokemonSpriteUtils";

describe("pokemonSpriteUtils", () => {
  it("detects gif sprites case-insensitively", () => {
    expect(isGifSprite("https://a.com/foo.GIF")).toBe(true);
    expect(isGifSprite("https://a.com/foo.png")).toBe(false);
  });

  it("returns null sprite for missing pokemon", () => {
    expect(getPokemonSprite(null, false)).toEqual({ url: null, isGif: false });
  });

  it("prioritizes showdown shiny fallback chain for shiny mode", () => {
    const pokemon = {
      spriteShowdownShiny: null,
      spriteArtworkShiny: "https://img/art-shiny.png",
      spriteShowdown: "https://img/showdown.gif",
      spriteArtwork: "https://img/art.png",
      spriteShiny: "https://img/shiny.png",
      spriteDefault: "https://img/default.png",
      image: "https://img/image.png",
    };

    expect(getPokemonSprite(pokemon, true)).toEqual({
      url: "https://img/art-shiny.png",
      isGif: false,
    });
  });

  it("uses showdown gif in normal mode when available", () => {
    const pokemon = {
      spriteShowdown: "https://img/showdown.gif",
      spriteArtwork: "https://img/art.png",
      spriteDefault: "https://img/default.png",
      image: "https://img/image.png",
    };

    expect(getPokemonSprite(pokemon, false)).toEqual({
      url: "https://img/showdown.gif",
      isGif: true,
    });
  });
});
