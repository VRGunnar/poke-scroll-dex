import { beforeEach, describe, expect, it, vi } from "vitest";
import { PokemonDataSource } from "./pokemon";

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
    const getPokemonSpy = vi
      .spyOn(dataSource, "getPokemon")
      .mockResolvedValue({ id: 1 } as any);

    await dataSource.getRandomPokemon();

    expect(randomSpy).toHaveBeenCalledTimes(1);
    expect(getPokemonSpy).toHaveBeenCalledWith(1);
  });

  it("can produce upper-bound id", async () => {
    const dataSource = new PokemonDataSource();
    vi.spyOn(Math, "random").mockReturnValue(0.999999);
    const getPokemonSpy = vi
      .spyOn(dataSource, "getPokemon")
      .mockResolvedValue({ id: 1025 } as any);

    await dataSource.getRandomPokemon();

    expect(getPokemonSpy).toHaveBeenCalledWith(1025);
  });
});
