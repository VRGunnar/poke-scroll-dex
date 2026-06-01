/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/apolloClient", () => ({
  apolloClient: {
    query: vi.fn(),
  },
}));

import { apolloClient } from "../lib/apolloClient";
import { PokemonCountDocument, RandomPokemonDocument } from "../gql/graphql";
import {
  usePokemonExplorerStore,
  selectCanGoBack,
  selectCanGoForward,
  selectCanResetHistory,
  selectHistoryPosition,
  selectHistoryTotal,
  selectIsHistoryActive,
} from "./pokemonExplorerStore";

const queryMock = vi.mocked(apolloClient.query);

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function pokemonRef(id: number) {
  return { id, name: `pokemon-${id}` } as any;
}

function resetStore() {
  usePokemonExplorerStore.setState({
    historyIds: [],
    historyIndex: -1,
    pokemonRef: null,
    loading: false,
    errorText: null,
    requestSeq: 0,
    initialized: false,
  });
  localStorage.clear();
}

describe("pokemonExplorerStore", () => {
  beforeEach(() => {
    queryMock.mockReset();
    resetStore();
  });

  it("initializes once and calls random only the first time", async () => {
    queryMock
      .mockResolvedValueOnce({
        data: { pokemonCount: { min: 1, max: 1025 } },
      } as any)
      .mockResolvedValueOnce({
        data: { randomPokemon: pokemonRef(25) },
      } as any);

    await usePokemonExplorerStore.getState().initialize();
    await usePokemonExplorerStore.getState().initialize();

    expect(queryMock).toHaveBeenCalledTimes(2);
    expect(queryMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        query: PokemonCountDocument,
        fetchPolicy: "cache-first",
      }),
    );
    expect(queryMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        query: RandomPokemonDocument,
        fetchPolicy: "network-only",
      }),
    );
    expect(usePokemonExplorerStore.getState().initialized).toBe(true);
  });

  it("fetchById clamps id and pushes history on success", async () => {
    queryMock.mockResolvedValue({ data: { pokemon: pokemonRef(1) } } as any);

    await usePokemonExplorerStore.getState().fetchById(0);

    expect(queryMock).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { id: 1 },
        fetchPolicy: "cache-first",
      }),
    );
    expect(usePokemonExplorerStore.getState().historyIds).toEqual([1]);
    expect(usePokemonExplorerStore.getState().historyIndex).toBe(0);
    expect(usePokemonExplorerStore.getState().errorText).toBeNull();
  });

  it("sets not-found error when pokemon payload is empty", async () => {
    queryMock.mockResolvedValue({ data: { pokemon: null } } as any);

    await usePokemonExplorerStore.getState().fetchById(100);

    expect(usePokemonExplorerStore.getState().errorText).toBe(
      "Pokemon not found",
    );
  });

  it("normalizes 404 to pokemon not found", async () => {
    queryMock.mockRejectedValue(
      new Error("Request failed with status code 404"),
    );

    await usePokemonExplorerStore.getState().fetchById(10);

    expect(usePokemonExplorerStore.getState().errorText).toBe(
      "Pokemon not found",
    );
  });

  it("normalizes generic errors to retry message", async () => {
    queryMock.mockRejectedValue(new Error("Network down"));

    await usePokemonExplorerStore.getState().fetchById(10);

    expect(usePokemonExplorerStore.getState().errorText).toBe(
      "Connection failed - try again",
    );
  });

  it("moves through history with previous and next", async () => {
    usePokemonExplorerStore.setState({
      historyIds: [1, 2],
      historyIndex: 1,
    });

    queryMock.mockResolvedValueOnce({
      data: { pokemon: pokemonRef(1) },
    } as any);
    await usePokemonExplorerStore.getState().previous();
    expect(usePokemonExplorerStore.getState().historyIndex).toBe(0);

    queryMock.mockResolvedValueOnce({
      data: { pokemon: pokemonRef(2) },
    } as any);
    await usePokemonExplorerStore.getState().next();
    expect(usePokemonExplorerStore.getState().historyIndex).toBe(1);
  });

  it("appends random pokemon history and avoids duplicate trailing ids", async () => {
    queryMock
      .mockResolvedValueOnce({ data: { randomPokemon: pokemonRef(7) } } as any)
      .mockResolvedValueOnce({ data: { randomPokemon: pokemonRef(7) } } as any);

    await usePokemonExplorerStore.getState().random();
    await usePokemonExplorerStore.getState().random();

    expect(usePokemonExplorerStore.getState().historyIds).toEqual([7]);
    expect(usePokemonExplorerStore.getState().historyIndex).toBe(0);
  });

  it("ignores stale responses when a newer request has started", async () => {
    const first = deferred<{ data: { pokemon: any } }>();

    queryMock
      .mockImplementationOnce(() => first.promise as any)
      .mockResolvedValueOnce({ data: { pokemon: pokemonRef(2) } } as any);

    const firstCall = usePokemonExplorerStore.getState().fetchById(1);
    const secondCall = usePokemonExplorerStore.getState().fetchById(2);

    await secondCall;
    first.resolve({ data: { pokemon: pokemonRef(1) } });
    await firstCall;

    expect((usePokemonExplorerStore.getState().pokemonRef as any)?.id).toBe(2);
    expect(usePokemonExplorerStore.getState().historyIds).toEqual([2]);
  });

  it("computes selectors from history state", () => {
    const state = {
      historyIds: [10, 25, 50],
      historyIndex: 1,
    } as any;

    expect(selectCanGoBack(state)).toBe(true);
    expect(selectCanGoForward(state)).toBe(true);
    expect(selectIsHistoryActive(state)).toBe(true);
    expect(selectCanResetHistory(state)).toBe(true);
    expect(selectHistoryTotal(state)).toBe(3);
    expect(selectHistoryPosition(state)).toBe(2);
  });

  it("resets history to the current pokemon", () => {
    usePokemonExplorerStore.setState({
      historyIds: [4, 7, 25],
      historyIndex: 2,
      pokemonRef: pokemonRef(25),
    });

    usePokemonExplorerStore.getState().resetHistory();

    expect(usePokemonExplorerStore.getState().historyIds).toEqual([25]);
    expect(usePokemonExplorerStore.getState().historyIndex).toBe(0);
  });
});
