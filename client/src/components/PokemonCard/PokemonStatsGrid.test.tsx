import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PokemonStatsGrid } from "./PokemonStatsGrid";

describe("PokemonStatsGrid", () => {
  it("renders all standard stat labels", () => {
    render(
      <PokemonStatsGrid
        accentColor="#ff6b3b"
        stats={[
          { name: "hp", value: 45 },
          { name: "attack", value: 49 },
          { name: "defense", value: 49 },
          { name: "special-attack", value: 65 },
          { name: "special-defense", value: 65 },
          { name: "speed", value: 45 },
        ]}
      />,
    );

    expect(screen.getByText("HP")).toBeInTheDocument();
    expect(screen.getByText("Attack")).toBeInTheDocument();
    expect(screen.getByText("Defense")).toBeInTheDocument();
    expect(screen.getByText("Sp. Atk")).toBeInTheDocument();
    expect(screen.getByText("Sp. Def")).toBeInTheDocument();
    expect(screen.getByText("Speed")).toBeInTheDocument();
  });

  it("shows zero for missing stat values", () => {
    render(
      <PokemonStatsGrid
        accentColor="#ff6b3b"
        stats={[{ name: "hp", value: 45 }]}
      />,
    );

    const zeroValues = screen.getAllByText("0");
    expect(zeroValues.length).toBeGreaterThan(0);
  });
});
