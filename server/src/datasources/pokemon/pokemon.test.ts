import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/redis", () => ({
  redis: null,
}));

import { PokemonDataSource } from "./";

describe("PokemonDataSource", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("calls REST get with pokemon path", async () => {
    const dataSource = new PokemonDataSource();
    const getSpy = vi
      .spyOn(dataSource as any, "get")
      .mockResolvedValue({ id: 25, name: "pikachu" });

    const result = await dataSource.getPokemon(25);

    expect(getSpy).toHaveBeenCalledWith("pokemon/25");
    expect(result).toEqual({ id: 25, name: "pikachu" });
  });

  it("generates random ids in range and delegates to getPokemon", async () => {
    const dataSource = new PokemonDataSource();
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
    const getSpy = vi.spyOn(dataSource as any, "get").mockResolvedValue({
      results: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        { name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" },
      ],
    });
    const getPokemonSpy = vi
      .spyOn(dataSource, "getPokemon")
      .mockResolvedValue({ id: 1 } as any);
    const getPokemonCountSpy = vi.spyOn(dataSource, "getPokemonCount");

    await dataSource.getRandomPokemon();

    expect(randomSpy).toHaveBeenCalledTimes(1);
    expect(getSpy).toHaveBeenCalledWith("pokemon?limit=2000");
    expect(getPokemonSpy).toHaveBeenCalledWith(1);
    expect(getPokemonCountSpy).not.toHaveBeenCalled();
  });

  it("can produce upper-bound id from pokemon index", async () => {
    const dataSource = new PokemonDataSource();
    vi.spyOn(Math, "random").mockReturnValue(0.999999);
    vi.spyOn(dataSource as any, "get").mockResolvedValue({
      results: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        { name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" },
        { name: "pecharunt", url: "https://pokeapi.co/api/v2/pokemon/1025/" },
      ],
    });
    const getPokemonSpy = vi
      .spyOn(dataSource, "getPokemon")
      .mockResolvedValue({ id: 1025 } as any);

    await dataSource.getRandomPokemon();

    expect(getPokemonSpy).toHaveBeenCalledWith(1025);
  });

  it("filters malformed pokemon URLs from the index", async () => {
    const dataSource = new PokemonDataSource();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    vi.spyOn(dataSource as any, "get").mockResolvedValue({
      results: [
        { name: "bad", url: "https://pokeapi.co/api/v2/pokemon-species/1/" },
        { name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" },
      ],
    });
    const getPokemonSpy = vi
      .spyOn(dataSource, "getPokemon")
      .mockResolvedValue({ id: 25 } as any);

    await dataSource.getRandomPokemon();

    expect(getPokemonSpy).toHaveBeenCalledWith(25);
  });
});
