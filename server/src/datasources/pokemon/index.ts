import { RESTDataSource } from "@apollo/datasource-rest";
import { handleError } from "../../helpers";
import { redis } from "../../lib/redis";

const DEFAULT_POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/";
const DEFAULT_POKEMON_CACHE_TTL = 60 * 60 * 24 * 7; // 7 days
const DEFAULT_COUNT_CACHE_TTL = 60 * 60 * 24 * 7; // 7 days
const DEFAULT_INDEX_CACHE_TTL = 60 * 60 * 24 * 7; // 7 days
const DEFAULT_POKEMON_INDEX_LIMIT = 2000;

const pokemonCacheTtl = Number(
  process.env.POKEMON_CACHE_TTL_SECONDS ?? DEFAULT_POKEMON_CACHE_TTL,
);
const pokemonCountCacheTtl = Number(
  process.env.POKEMON_COUNT_CACHE_TTL_SECONDS ?? DEFAULT_COUNT_CACHE_TTL,
);
const pokemonIndexCacheTtl = Number(
  process.env.POKEMON_INDEX_CACHE_TTL_SECONDS ?? DEFAULT_INDEX_CACHE_TTL,
);
const pokemonIndexLimit = Number(
  process.env.POKEMON_INDEX_LIMIT ?? DEFAULT_POKEMON_INDEX_LIMIT,
);

async function getFromCache<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const cached = await redis.get(key);
    console.log("CACHE HIT: ", key, cached ? "HIT" : "MISS");
    return cached ? (JSON.parse(cached) as T) : null;
  } catch (error) {
    console.error(`[Cache] Failed to get key "${key}":`, error);
    return null;
  }
}

async function setInCache(
  key: string,
  value: unknown,
  ttl: number,
): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttl);
    console.log("CACHE SET: ", key, "saved to cache");
  } catch (error) {
    console.error(`[Cache] Failed to set key "${key}":`, error);
    // Cache write failures are non-fatal
  }
}

export type Pokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  order: number;
  is_default: boolean;
  abilities: {
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }[];
  types: {
    slot: number;
    type: { name: string; url: string };
  }[];
  stats: {
    base_stat: number;
    effort: number;
    stat: { name: string; url: string };
  }[];
  cries?: {
    latest?: string;
    legacy?: string;
  };
  species: {
    name: string;
    url: string;
  };
  sprites: {
    front_default?: string;
    front_shiny?: string;
    other?: {
      "official-artwork"?: { front_default?: string; front_shiny?: string };
      showdown?: {
        front_default?: string;
        front_shiny?: string;
        back_default?: string;
        back_shiny?: string;
      };
    };
  };
};

type PokemonListItem = {
  name: string;
  url: string;
};

function getPokemonIdFromUrl(url: string): number | null {
  const match = /\/pokemon\/(\d+)\/?$/i.exec(url);
  if (!match) return null;

  const parsed = Number(match[1]);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export class PokemonDataSource extends RESTDataSource {
  override readonly baseURL =
    process.env.POKEAPI_BASE_URL ?? DEFAULT_POKEAPI_BASE_URL;

  public async getPokemon(id: number) {
    try {
      const cacheKey = `pokemon:id:${id}`;
      const cached = await getFromCache<Pokemon>(cacheKey);
      if (cached) return cached;

      const data = await this.get<Pokemon>(`pokemon/${id}`);
      await setInCache(cacheKey, data, pokemonCacheTtl);
      return data;
    } catch (error) {
      handleError(error);
    }
  }

  public async getRandomPokemon() {
    const pokemonIds = await this.getPokemonIdsIndex();
    const randomIndex = Math.floor(Math.random() * pokemonIds.length);
    const randomId = pokemonIds[randomIndex];
    return this.getPokemon(randomId);
  }

  public async getPokemonIdsIndex(): Promise<number[]> {
    const cacheKey = `pokemon:index:ids:limit:${pokemonIndexLimit}`;
    const cached = await getFromCache<number[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    try {
      const data = await this.get<{ results: PokemonListItem[] }>(
        `pokemon?limit=${pokemonIndexLimit}`,
      );

      const ids = data.results
        .map((item) => getPokemonIdFromUrl(item.url))
        .filter((id): id is number => id != null);

      if (ids.length === 0) {
        throw new Error("PokeAPI returned an empty Pokemon index.");
      }

      await setInCache(cacheKey, ids, pokemonIndexCacheTtl);
      return ids;
    } catch (error) {
      handleError(error);
    }
  }

  public async getPokemonCount(): Promise<{ min: number; max: number }> {
    const cacheKey = "pokemon:count";
    const cached = await getFromCache<{ min: number; max: number }>(cacheKey);
    if (cached) return cached;

    try {
      const data = await this.get<{ count: number }>("pokemon?limit=1");
      const result = { min: 1, max: data.count };
      await setInCache(cacheKey, result, pokemonCountCacheTtl);
      return result;
    } catch (error) {
      handleError(error);
    }
  }
}
