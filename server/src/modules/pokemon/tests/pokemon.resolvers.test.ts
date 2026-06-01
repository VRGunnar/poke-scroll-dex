import { describe, expect, it, vi } from "vitest";
import resolvers from "../pokemon.resolvers";

describe("pokemon resolvers", () => {
  it("delegates query resolvers to datasource", async () => {
    const getRandomPokemon = vi.fn().mockResolvedValue({ id: 25 });
    const getPokemon = vi.fn().mockResolvedValue({ id: 7 });
    const context = {
      dataSources: {
        pokemon: {
          getRandomPokemon,
          getPokemon,
        },
      },
    } as any;

    await resolvers.Query.randomPokemon({}, {}, context);
    await resolvers.Query.pokemon({}, { id: 7 }, context);

    expect(getRandomPokemon).toHaveBeenCalledTimes(1);
    expect(getPokemon).toHaveBeenCalledWith(7);
  });

  it("maps sprite and cry fallback fields", () => {
    const parent = {
      sprites: {
        front_default: "default.png",
        front_shiny: "shiny.png",
        other: {
          "official-artwork": {
            front_default: "art.png",
            front_shiny: "art-shiny.png",
          },
          showdown: {
            front_default: "showdown.gif",
            front_shiny: "showdown-shiny.gif",
          },
        },
      },
      cries: {
        latest: "latest.ogg",
        legacy: "legacy.ogg",
      },
      types: [{ type: { name: "electric" } }],
      abilities: [{ ability: { name: "static" } }],
      stats: [{ stat: { name: "speed" }, base_stat: 90 }],
    } as any;

    expect(resolvers.Pokemon.image(parent)).toBe("art.png");
    expect(resolvers.Pokemon.cryLatest(parent)).toBe("latest.ogg");
    expect(resolvers.Pokemon.cryLegacy(parent)).toBe("legacy.ogg");
    expect(resolvers.Pokemon.spriteDefault(parent)).toBe("default.png");
    expect(resolvers.Pokemon.spriteShiny(parent)).toBe("shiny.png");
    expect(resolvers.Pokemon.spriteArtwork(parent)).toBe("art.png");
    expect(resolvers.Pokemon.spriteArtworkShiny(parent)).toBe("art-shiny.png");
    expect(resolvers.Pokemon.spriteShowdown(parent)).toBe("showdown.gif");
    expect(resolvers.Pokemon.spriteShowdownShiny(parent)).toBe(
      "showdown-shiny.gif",
    );
    expect(resolvers.Pokemon.types(parent)).toEqual(["electric"]);
    expect(resolvers.Pokemon.abilities(parent)).toEqual(["static"]);
    expect(resolvers.Pokemon.stats(parent)).toEqual([
      { name: "speed", value: 90 },
    ]);
  });

  it("returns null and empty arrays when optional fields are missing", () => {
    const parent = {} as any;

    expect(resolvers.Pokemon.image(parent)).toBeNull();
    expect(resolvers.Pokemon.cryLatest(parent)).toBeNull();
    expect(resolvers.Pokemon.cryLegacy(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteDefault(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteShiny(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteArtwork(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteArtworkShiny(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteShowdown(parent)).toBeNull();
    expect(resolvers.Pokemon.spriteShowdownShiny(parent)).toBeNull();
    expect(resolvers.Pokemon.types(parent)).toEqual([]);
    expect(resolvers.Pokemon.abilities(parent)).toEqual([]);
    expect(resolvers.Pokemon.stats(parent)).toEqual([]);
  });
});
