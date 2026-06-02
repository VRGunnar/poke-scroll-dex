import { type FragmentType } from "../gql";
import {
  PokemonByIdDocument,
  PokemonCountDocument,
  PokemonFieldsFragmentDoc,
  RandomPokemonDocument,
} from "../gql/graphql";
import { apolloClient } from "../lib/apolloClient";
import {
  MAX_POKEMON_ID,
  MIN_POKEMON_ID,
  clampPokemonId,
} from "../components/constants";
import { create } from "zustand";
import type { ResultOf } from "@graphql-typed-document-node/core";
import { persist } from "zustand/middleware";

type PokemonRef = FragmentType<typeof PokemonFieldsFragmentDoc>;
type PokemonData = ResultOf<typeof PokemonFieldsFragmentDoc>;

type PokemonExplorerState = {
  historyIds: number[];
  historyIndex: number;
  pokemonRef: PokemonRef | null;
  loading: boolean;
  errorText: string | null;
  requestSeq: number;
  initialized: boolean;
  pokemonRange: { min: number; max: number };
  initialize: () => Promise<void>;
  fetchById: (
    id: number,
    options?: {
      mode?: "push" | "history";
      historyIndex?: number;
    },
  ) => Promise<void>;
  previous: () => Promise<void>;
  next: () => Promise<void>;
  random: () => Promise<void>;
  resetHistory: () => void;
};

function normalizeError(error: unknown) {
  const message = error instanceof Error ? error.message : "Connection failed";
  return message.includes("404")
    ? "Pokemon not found"
    : "Connection failed - try again";
}

function pushHistory(
  previous: Pick<PokemonExplorerState, "historyIds" | "historyIndex">,
  id: number,
) {
  if (previous.historyIds[previous.historyIds.length - 1] === id)
    return previous;

  const nextIds = [
    ...previous.historyIds.slice(0, previous.historyIndex + 1),
    id,
  ];
  return {
    historyIds: nextIds,
    historyIndex: nextIds.length - 1,
  };
}

function appendHistory(
  previous: Pick<PokemonExplorerState, "historyIds" | "historyIndex">,
  id: number,
) {
  const lastIndex = previous.historyIds.length - 1;
  if (previous.historyIds[lastIndex] === id) {
    return {
      historyIds: previous.historyIds,
      historyIndex: lastIndex,
    };
  }

  const nextIds = [...previous.historyIds, id];
  return {
    historyIds: nextIds,
    historyIndex: nextIds.length - 1,
  };
}

function getPokemonId(pokemonRef: PokemonRef) {
  return (pokemonRef as unknown as PokemonData).id;
}

export const usePokemonExplorerStore = create<PokemonExplorerState>()(
  persist(
    (set, get) => ({
      historyIds: [],
      historyIndex: -1,
      pokemonRef: null,
      loading: false,
      errorText: null,
      requestSeq: 0,
      initialized: false,
      pokemonRange: { min: MIN_POKEMON_ID, max: MAX_POKEMON_ID },

      initialize: async () => {
        if (get().initialized) return;
        set({ initialized: true });

        try {
          const countResult = await apolloClient.query({
            query: PokemonCountDocument,
            fetchPolicy: "cache-first",
          });
          const range = countResult.data?.pokemonCount;
          if (range) {
            set({ pokemonRange: { min: range.min, max: range.max } });
          }
        } catch {
          // Fall back to hardcoded constants if the query fails
        }

        await get().random();
      },

      fetchById: async (id, options) => {
        const mode = options?.mode ?? "push";
        const nextHistoryIndex = options?.historyIndex;
        const { min, max } = get().pokemonRange;
        const clampedId = clampPokemonId(id, min, max);
        const sequence = get().requestSeq + 1;

        set({ loading: true, errorText: null, requestSeq: sequence });

        try {
          const nextPokemonRef = (
            await apolloClient.query({
              query: PokemonByIdDocument,
              variables: { id: clampedId },
              fetchPolicy: "cache-first",
            })
          ).data?.pokemon;

          if (!nextPokemonRef) {
            set((prev) =>
              prev.requestSeq === sequence
                ? { errorText: "Pokemon not found", loading: false }
                : prev,
            );
          } else if (mode === "history" && nextHistoryIndex != null) {
            set((prev) => {
              if (prev.requestSeq !== sequence) return prev;
              if (
                nextHistoryIndex < 0 ||
                nextHistoryIndex >= prev.historyIds.length
              ) {
                return prev;
              }
              return {
                pokemonRef: nextPokemonRef,
                historyIndex: nextHistoryIndex,
              };
            });
          } else {
            set((prev) => {
              if (prev.requestSeq !== sequence) return prev;
              return {
                pokemonRef: nextPokemonRef,
                ...pushHistory(prev, getPokemonId(nextPokemonRef)),
              };
            });
          }
        } catch (error) {
          if (get().requestSeq !== sequence) return;
          set({ errorText: normalizeError(error) });
        } finally {
          if (get().requestSeq === sequence) set({ loading: false });
        }
      },

      previous: async () => {
        if (get().loading) return;

        const nextHistoryIndex = get().historyIndex - 1;
        if (nextHistoryIndex < 0) return;

        const targetId = get().historyIds[nextHistoryIndex];
        if (!targetId) return;

        await get().fetchById(targetId, {
          mode: "history",
          historyIndex: nextHistoryIndex,
        });
      },

      next: async () => {
        if (get().loading) return;

        const nextHistoryIndex = get().historyIndex + 1;
        if (nextHistoryIndex >= get().historyIds.length) return;

        const targetId = get().historyIds[nextHistoryIndex];
        if (!targetId) return;

        await get().fetchById(targetId, {
          mode: "history",
          historyIndex: nextHistoryIndex,
        });
      },

      random: async () => {
        if (get().loading) return;

        const sequence = get().requestSeq + 1;
        set({ loading: true, errorText: null, requestSeq: sequence });

        try {
          const nextPokemonRef = (
            await apolloClient.query({
              query: RandomPokemonDocument,
              fetchPolicy: "network-only",
            })
          ).data?.randomPokemon;

          if (!nextPokemonRef) {
            set((prev) =>
              prev.requestSeq === sequence
                ? { errorText: "Pokemon not found", loading: false }
                : prev,
            );
          } else {
            set((prev) => {
              if (prev.requestSeq !== sequence) return prev;
              return {
                pokemonRef: nextPokemonRef,
                ...appendHistory(prev, getPokemonId(nextPokemonRef)),
              };
            });
          }
        } catch (error) {
          if (get().requestSeq !== sequence) return;
          set({ errorText: normalizeError(error) });
        } finally {
          if (get().requestSeq === sequence) set({ loading: false });
        }
      },

      resetHistory: () => {
        const currentPokemon = get().pokemonRef;
        if (!currentPokemon) {
          set({ historyIds: [], historyIndex: -1 });
          return;
        }

        const currentId = getPokemonId(currentPokemon);
        set({ historyIds: [currentId], historyIndex: 0 });
      },
    }),
    {
      name: "pokemon-explorer-store",
    },
  ),
);

export const selectCanGoBack = (state: PokemonExplorerState) =>
  state.historyIndex > 0;

export const selectCanGoForward = (state: PokemonExplorerState) =>
  state.historyIndex >= 0 && state.historyIndex < state.historyIds.length - 1;

export const selectIsHistoryActive = (state: PokemonExplorerState) =>
  state.historyIds.length > 0 &&
  state.historyIndex < state.historyIds.length - 1;

export const selectHistoryTotal = (state: PokemonExplorerState) =>
  state.historyIds.length;

export const selectHistoryPosition = (state: PokemonExplorerState) =>
  state.historyIndex >= 0 ? state.historyIndex + 1 : 0;

export const selectCanResetHistory = (state: PokemonExplorerState) =>
  state.historyIds.length > 1;
