import { ApolloServer } from "@apollo/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import resolvers from "../pokemon.resolvers";

const typeDefs = `
  type PokemonCount {
    min: Int!
    max: Int!
  }

  type Pokemon {
    id: Int!
    name: String!
    image: String
    cryLatest: String
    cryLegacy: String
    spriteDefault: String
    spriteShiny: String
    spriteArtwork: String
    spriteArtworkShiny: String
    spriteShowdown: String
    spriteShowdownShiny: String
    types: [String!]!
    abilities: [String!]!
    height: Int
    weight: Int
    stats: [PokemonStat!]!
  }

  type PokemonStat {
    name: String!
    value: Int!
  }

  type Query {
    randomPokemon: Pokemon!
    pokemon(id: Int!): Pokemon
    pokemonCount: PokemonCount!
  }
`;

type TestContext = {
  dataSources: {
    pokemon: {
      getRandomPokemon: ReturnType<typeof vi.fn>;
      getPokemon: ReturnType<typeof vi.fn>;
      getPokemonCount: ReturnType<typeof vi.fn>;
    };
  };
};

let server: ApolloServer<TestContext>;
let contextValue: TestContext;

beforeEach(async () => {
  contextValue = {
    dataSources: {
      pokemon: {
        getRandomPokemon: vi.fn(),
        getPokemon: vi.fn(),
        getPokemonCount: vi.fn(),
      },
    },
  };

  server = new ApolloServer<TestContext>({
    typeDefs,
    resolvers,
  });

  await server.start();
});

afterEach(async () => {
  await server.stop();
});

describe("pokemon GraphQL integration", () => {
  it("executes RandomPokemon query path", async () => {
    contextValue.dataSources.pokemon.getRandomPokemon.mockResolvedValue({
      id: 25,
      name: "pikachu",
      sprites: {
        other: {
          "official-artwork": {
            front_default: "art.png",
          },
        },
      },
      cries: {},
      types: [{ type: { name: "electric" } }],
      abilities: [{ ability: { name: "static" } }],
      stats: [{ stat: { name: "speed" }, base_stat: 90 }],
      height: 4,
      weight: 60,
    });

    const result = await server.executeOperation(
      {
        query: `
          query RandomPokemon {
            randomPokemon {
              id
              name
              image
              types
              abilities
              stats {
                name
                value
              }
            }
          }
        `,
      },
      { contextValue },
    );

    expect(result.body.kind).toBe("single");
    if (result.body.kind === "single") {
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data).toEqual({
        randomPokemon: {
          id: 25,
          name: "pikachu",
          image: "art.png",
          types: ["electric"],
          abilities: ["static"],
          stats: [{ name: "speed", value: 90 }],
        },
      });
    }
  });

  it("executes PokemonById query path", async () => {
    contextValue.dataSources.pokemon.getPokemon.mockResolvedValue({
      id: 7,
      name: "squirtle",
      sprites: {
        other: {
          "official-artwork": {
            front_default: "squirtle.png",
          },
        },
      },
      cries: {
        latest: "cry.ogg",
      },
      types: [{ type: { name: "water" } }],
      abilities: [{ ability: { name: "torrent" } }],
      stats: [{ stat: { name: "defense" }, base_stat: 65 }],
      height: 5,
      weight: 90,
    });

    const result = await server.executeOperation(
      {
        query: `
          query PokemonById($id: Int!) {
            pokemon(id: $id) {
              id
              name
              cryLatest
              types
              stats {
                name
                value
              }
            }
          }
        `,
        variables: { id: 7 },
      },
      { contextValue },
    );

    expect(result.body.kind).toBe("single");
    if (result.body.kind === "single") {
      expect(result.body.singleResult.errors).toBeUndefined();
      expect(result.body.singleResult.data).toEqual({
        pokemon: {
          id: 7,
          name: "squirtle",
          cryLatest: "cry.ogg",
          types: ["water"],
          stats: [{ name: "defense", value: 65 }],
        },
      });
    }
    expect(contextValue.dataSources.pokemon.getPokemon).toHaveBeenCalledWith(7);
  });
});
