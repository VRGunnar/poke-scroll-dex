import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PokemonSprite } from "./PokemonSprite";

describe("PokemonSprite", () => {
  it("renders image with alt text when sprite exists", () => {
    render(
      <PokemonSprite
        spriteUrl="https://img/pikachu.png"
        isGif={false}
        name="Pikachu"
      />,
    );

    expect(screen.getByRole("img", { name: "Pikachu" })).toBeInTheDocument();
  });

  it("renders fallback text and disabled tab index when cry is unavailable", () => {
    render(<PokemonSprite spriteUrl={null} isGif={false} name="Ditto" />);

    expect(screen.getByText("NO IMAGE")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ditto cry unavailable" }),
    ).toHaveAttribute("tabindex", "-1");
  });

  it("fires click and keydown handlers when provided", () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();

    render(
      <PokemonSprite
        spriteUrl="https://img/charmander.gif"
        isGif
        name="Charmander"
        cryUrl="https://cry/charmander.ogg"
        onClick={onClick}
        onKeyDown={onKeyDown}
      />,
    );

    const spriteButton = screen.getByRole("button", {
      name: "Play Charmander cry",
    });

    fireEvent.click(spriteButton);
    fireEvent.keyDown(spriteButton, { key: "Enter" });

    expect(spriteButton).toHaveAttribute("tabindex", "0");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
