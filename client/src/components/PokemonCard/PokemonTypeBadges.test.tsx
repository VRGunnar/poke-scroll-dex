import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PokemonTypeBadges } from "./PokemonTypeBadges";

describe("PokemonTypeBadges", () => {
  it("renders uppercase type labels", () => {
    render(<PokemonTypeBadges types={["fire", "water"]} />);
    expect(screen.getByLabelText("Pokemon types")).toBeInTheDocument();
    expect(screen.getByText("FIRE")).toBeInTheDocument();
    expect(screen.getByText("WATER")).toBeInTheDocument();
  });

  it("falls back to neutral accent for unknown types", () => {
    render(<PokemonTypeBadges types={["unknown"]} />);

    const badge = screen.getByText("UNKNOWN");
    expect(badge).toHaveStyle({ color: "#aaaaaa" });
  });
});
