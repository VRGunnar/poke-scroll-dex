/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the Apollo client so no network requests are made
vi.mock("../../lib/apolloClient", () => ({
  apolloClient: { query: vi.fn() },
}));

// Mock the store to control state imperatively in each test
vi.mock("../../stores/pokemonExplorerStore", () => {
  const mockStore = vi.fn();
  return {
    usePokemonExplorerStore: mockStore,
    selectCanGoBack: (s: any) => s.historyIndex > 0,
    selectCanGoForward: (s: any) => s.historyIndex < s.historyIds.length - 1,
    selectCanResetHistory: (s: any) => s.historyIds.length > 1,
    selectIsHistoryActive: (s: any) => s.historyIndex < s.historyIds.length - 1,
    selectHistoryTotal: (s: any) => s.historyIds.length,
    selectHistoryPosition: (s: any) => s.historyIndex + 1,
  };
});

// Mock framer-motion to avoid animation complexity in tests
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
  MotionConfig: ({ children }: any) => <>{children}</>,
  useReducedMotion: () => false,
}));

// Mock canvas-dependent BackgroundCanvas
vi.mock("../BackgroundCanvas", () => ({
  PokemonBackgroundCanvas: () => null,
}));

import { usePokemonExplorerStore } from "../../stores/pokemonExplorerStore";
import { PokemonView } from ".";
import userEvent from "@testing-library/user-event";

const mockStore = vi.mocked(usePokemonExplorerStore);

const defaultState = {
  pokemonRef: null,
  loading: false,
  errorText: null as string | null,
  initialized: false,
  historyIds: [] as number[],
  historyIndex: -1,
  initialize: vi.fn(),
  previous: vi.fn(),
  next: vi.fn(),
  random: vi.fn(),
  resetHistory: vi.fn(),
};

function setupStore(overrides: Partial<typeof defaultState> = {}) {
  const state = { ...defaultState, ...overrides };
  // Zustand selector: store(selector) => selector(state)
  mockStore.mockImplementation((selector: any) => selector(state));
}

describe("PokemonView", () => {
  beforeEach(() => {
    setupStore();
  });

  it("renders without crashing when no pokemon is loaded", () => {
    setupStore({ pokemonRef: null });
    render(<PokemonView />);
    // Hint bar should be visible on larger viewports
    expect(
      screen.getByText(/Pokedex - Scroll wheel or buttons to explore/i),
    ).toBeInTheDocument();
  });

  it("renders error message when errorText is set", () => {
    setupStore({
      pokemonRef: null,
      errorText: "Connection failed - try again",
    });
    render(<PokemonView />);
    expect(
      screen.getByText(/connection failed - try again/i),
    ).toBeInTheDocument();
  });

  it("renders PREV and NEXT buttons as disabled when history is empty", () => {
    setupStore({ pokemonRef: null });
    render(<PokemonView />);
    expect(
      screen.getByRole("button", { name: /load previous pokemon/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /load next pokemon/i }),
    ).toBeDisabled();
  });

  it("renders RANDOM button as enabled when not loading", () => {
    setupStore({ pokemonRef: null, loading: false });
    render(<PokemonView />);
    expect(
      screen.getByRole("button", { name: /load random pokemon/i }),
    ).not.toBeDisabled();
  });

  it("renders RANDOM button as disabled while loading", () => {
    setupStore({ pokemonRef: null, loading: true });
    render(<PokemonView />);
    expect(
      screen.getByRole("button", { name: /load random pokemon/i }),
    ).toBeDisabled();
  });

  it("calls initialize on mount", () => {
    const initialize = vi.fn().mockResolvedValue(undefined);
    setupStore({ initialize });
    render(<PokemonView />);
    expect(initialize).toHaveBeenCalledTimes(1);
  });

  it("renders reset history button disabled when history has 0 or 1 entry", () => {
    setupStore({ historyIds: [25], historyIndex: 0 });
    render(<PokemonView />);
    expect(
      screen.getByRole("button", { name: /reset history/i }),
    ).toBeDisabled();
  });

  it("calls resetHistory when reset button is clicked", async () => {
    const user = userEvent.setup();
    const resetHistory = vi.fn();
    setupStore({
      historyIds: [1, 25],
      historyIndex: 1,
      resetHistory,
      loading: false,
    });

    render(<PokemonView />);
    await user.click(screen.getByRole("button", { name: /reset history/i }));

    expect(resetHistory).toHaveBeenCalledTimes(1);
  });
});
