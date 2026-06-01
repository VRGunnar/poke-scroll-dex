import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCardTransition } from "./cardAnimationUtils";
import { getPokemonSprite } from "../Sprite/utils";
import { PokemonMetricsPanel } from "../MetricsPanel";
import { PokemonSprite } from "../Sprite";
import { Button } from "../Button";
import { Loader } from "../Loader";
import { useFragment } from "../../gql";
import { PokemonFieldsFragmentDoc } from "../../gql/graphql";
import { PokemonBackgroundCanvas } from "../BackgroundCanvas";
import { PokemonStatsGrid } from "../StatsGrid";
import { PokemonTypeBadges } from "../TypeBadges";
import {
  formatPokemonId,
  formatPokemonName,
  getTypePalette,
} from "../constants";
import {
  selectCanGoBack,
  selectCanGoForward,
  selectCanResetHistory,
  selectHistoryPosition,
  selectHistoryTotal,
  selectIsHistoryActive,
  usePokemonExplorerStore,
} from "../../stores/pokemonExplorerStore";
import "./pokemonView.css";

const LOADER_DELAY_MS = 300;

export function PokemonView() {
  // Delayed loader state to avoid flashing for fast loads
  const [showLoader, setShowLoader] = useState(false);
  const [audioErrorText, setAudioErrorText] = useState<string | null>(null);

  // Local state for animating stats after card transition
  const [displayedStats, setDisplayedStats] = useState<
    Array<{ name: string; value: number }>
  >([]);

  const pokemonRef = usePokemonExplorerStore((state) => state.pokemonRef);
  const pokemon = useFragment(PokemonFieldsFragmentDoc, pokemonRef);

  const loading = usePokemonExplorerStore((state) => state.loading);
  const errorText = usePokemonExplorerStore((state) => state.errorText);
  const initialize = usePokemonExplorerStore((state) => state.initialize);
  const previous = usePokemonExplorerStore((state) => state.previous);
  const next = usePokemonExplorerStore((state) => state.next);
  const random = usePokemonExplorerStore((state) => state.random);
  const resetHistory = usePokemonExplorerStore((state) => state.resetHistory);
  const canGoBack = usePokemonExplorerStore(selectCanGoBack);
  const canGoForward = usePokemonExplorerStore(selectCanGoForward);
  const canResetHistory = usePokemonExplorerStore(selectCanResetHistory);
  const isHistoryActive = usePokemonExplorerStore(selectIsHistoryActive);
  const historyTotal = usePokemonExplorerStore(selectHistoryTotal);
  const historyPosition = usePokemonExplorerStore(selectHistoryPosition);

  const [isShiny, setIsShiny] = useState(false);
  const scrollAccumRef = useRef(0);
  const scrollTimeoutRef = useRef<number | null>(null);
  const cryAudioRef = useRef<HTMLAudioElement | null>(null);
  const explorerRootRef = useRef<HTMLElement | null>(null);
  const statsTimeoutRef = useRef<number | null>(null);

  // Track navigation intent for animation direction
  // -1: previous (up), 1: next (down), 0: random/neutral
  const [navDirection, setNavDirection] = useState(0);
  const cardVariants = useCardTransition(navDirection);

  const palette = useMemo(
    () => getTypePalette(pokemon?.types[0]),
    [pokemon?.types],
  );

  const sprite = useMemo(
    () => getPokemonSprite(pokemon, isShiny),
    [isShiny, pokemon],
  );

  const cryUrl = useMemo(
    () => pokemon?.cryLegacy ?? pokemon?.cryLatest ?? null,
    [pokemon?.cryLatest, pokemon?.cryLegacy],
  );

  // Show loader with delay to avoid flash
  useEffect(() => {
    let loaderTimeout: number | null = null;
    if (loading)
      loaderTimeout = window.setTimeout(
        () => setShowLoader(true),
        LOADER_DELAY_MS,
      );
    return () => {
      if (loaderTimeout != null) window.clearTimeout(loaderTimeout);
      setShowLoader(false);
    };
  }, [loading]);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current != null)
        window.clearTimeout(scrollTimeoutRef.current);
      if (statsTimeoutRef.current != null)
        window.clearTimeout(statsTimeoutRef.current);
      // Only pause audio, do not set ref to null (React 18+ restriction)
      cryAudioRef.current?.pause();
    };
  }, []);

  const playCry = useCallback(() => {
    if (!cryUrl || loading) return;

    // Always create a new Audio instance to avoid React mutation warnings
    const newAudio = new Audio(cryUrl);
    newAudio.preload = "auto";
    newAudio.currentTime = 0;
    cryAudioRef.current?.pause();
    cryAudioRef.current = newAudio;
    void newAudio.play().catch(() => {
      setAudioErrorText("Audio playback blocked - click again to retry");
    });
  }, [cryUrl, loading]);

  const goPrevious = useCallback(() => {
    setAudioErrorText(null);
    setNavDirection(-1);
    void previous();
  }, [previous]);

  const goNext = useCallback(() => {
    setAudioErrorText(null);
    setNavDirection(1);
    void next();
  }, [next]);

  const goRandom = useCallback(() => {
    setAudioErrorText(null);
    setNavDirection(1);
    void random();
  }, [random]);

  const clearHistory = useCallback(() => {
    setAudioErrorText(null);
    resetHistory();
  }, [resetHistory]);

  // Attach wheel event manually to allow preventDefault
  useEffect(() => {
    const el = explorerRootRef.current;
    if (!el) return;
    const handler = (event: WheelEvent) => {
      event.preventDefault();
      scrollAccumRef.current += event.deltaY;

      if (scrollTimeoutRef.current != null)
        window.clearTimeout(scrollTimeoutRef.current);

      scrollTimeoutRef.current = window.setTimeout(() => {
        const delta = scrollAccumRef.current;
        scrollAccumRef.current = 0;

        if (Math.abs(delta) <= 30 || loading) return;

        if (delta < 0 && canGoBack) {
          goPrevious();
          return;
        }

        if (delta > 0 && canGoForward) {
          goNext();
          return;
        }

        if (delta > 0) goRandom();
      }, 80);
    };

    el.addEventListener("wheel", handler, { passive: false });
    return () => {
      el.removeEventListener("wheel", handler);
    };
  }, [canGoBack, canGoForward, goNext, goPrevious, goRandom, loading]);

  return (
    <section className="fixed inset-0 w-full h-full min-h-dvh flex items-stretch justify-stretch bg-[#05050b]">
      <article
        ref={explorerRootRef}
        className="explorer-root relative w-full h-full min-h-dvh overflow-hidden text-[#e8e8ff] flex flex-col items-center justify-center"
        style={
          {
            ["--explorer-accent" as string]: palette.accent,
            ["--explorer-glow" as string]: palette.glow,
            ["--explorer-ring" as string]: `${palette.accent}66`,
          } as CSSProperties
        }
      >
        <PokemonBackgroundCanvas accentColor={palette.accent} />

        <div className="explorer-hint-bar explorer-orbitron absolute top-0 inset-x-0 hidden sm:block text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-center py-1.5 text-[#ff6b6b] uppercase z-20 px-2">
          Pokedex - Scroll wheel or buttons to explore
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {pokemon && (
            <motion.div
              key={pokemon.id}
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full flex flex-col items-center"
              style={{ position: "relative" }}
              onAnimationStart={() => {
                // Stagger: update stats halfway through the card animation (0.54s / 2)
                if (pokemon?.stats) {
                  if (statsTimeoutRef.current != null)
                    window.clearTimeout(statsTimeoutRef.current);
                  statsTimeoutRef.current = window.setTimeout(
                    () => setDisplayedStats(pokemon.stats),
                    270,
                  );
                }
              }}
              onAnimationComplete={() => {
                setNavDirection(0);
              }}
            >
              <div className="explorer-mode-pill explorer-orbitron relative z-20 mb-3 px-3 sm:px-4 py-2 w-full max-w-104 flex items-start justify-between gap-3 uppercase">
                <div className="min-w-0 text-left">
                  <p className="text-[8px] sm:text-[10px] tracking-[0.2em] text-white/65">
                    {isHistoryActive ? "History active" : "Random active"}
                  </p>
                  <p className="text-[9px] sm:text-[11px] tracking-[0.15em] mt-1 text-(--explorer-accent)">
                    {isHistoryActive
                      ? "Scroll: previous / next"
                      : "Scroll: random"}
                  </p>
                </div>

                <div className="min-w-0 flex flex-col items-end">
                  <div className="explorer-dex-id explorer-slide-in text-[10px] sm:text-[11px] mb-1 relative z-10">
                    {formatPokemonId(pokemon.id)}
                  </div>
                  <PokemonTypeBadges
                    types={pokemon.types}
                    className="justify-end gap-1 sm:gap-1.5 mb-0"
                  />
                </div>
              </div>

              <h1 className="explorer-orbitron explorer-name explorer-slide-in text-center text-2xl sm:text-3xl md:text-4xl font-black tracking-[0.12em] sm:tracking-widest px-2">
                {formatPokemonName(pokemon.name)}
              </h1>

              <div className="relative z-10 mt-2 mb-2 w-full max-w-112.5 px-1 flex items-center justify-center gap-2.5 md:flex-col md:gap-3">
                <PokemonSprite
                  spriteUrl={sprite.url}
                  isGif={sprite.isGif}
                  name={pokemon.name}
                  onClick={playCry}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      playCry();
                    }
                  }}
                  cryUrl={cryUrl}
                />
                <PokemonMetricsPanel
                  weight={pokemon.weight ?? 0}
                  height={pokemon.height ?? 0}
                  ability={
                    pokemon.abilities[0]?.replaceAll("-", " ") ?? "unknown"
                  }
                />
              </div>

              <div className="flex items-center gap-2 mt-3 mb-1 relative z-10">
                <Button
                  active={!isShiny}
                  onClick={() => setIsShiny(false)}
                  ariaLabel="Show normal sprite"
                >
                  NORMAL
                </Button>
                <Button
                  active={isShiny}
                  onClick={() => setIsShiny(true)}
                  ariaLabel="Show shiny sprite"
                >
                  SHINY
                </Button>
              </div>

              <PokemonStatsGrid
                stats={displayedStats}
                accentColor={palette.accent}
              />

              {/* Loader overlay */}
              {showLoader && (
                <div
                  className="absolute inset-0 z-50 flex items-center justify-center bg-[#05050bcc] pointer-events-auto transition-opacity duration-200 opacity-100"
                  style={{
                    animation: loading ? "fadeIn 0.2s" : "fadeOut 0.2s",
                  }}
                >
                  <Loader />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {(errorText ?? audioErrorText) && (
          <p className="explorer-orbitron text-[#ff6b6b] text-xs tracking-[0.15em] text-center mt-3 z-10">
            {`WARNING: ${errorText ?? audioErrorText}`}
          </p>
        )}

        <div className="relative sm:absolute sm:bottom-4 sm:left-5 sm:z-20 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 rounded-md bg-[#05050b80] sm:bg-transparent px-1.5 py-1 sm:px-0 sm:py-0 mt-2 sm:mt-0">
          <div className="explorer-orbitron block text-[8px] sm:text-[10px] text-white/45 sm:text-white/25 tracking-[0.14em] sm:tracking-[0.2em]">
            {historyTotal === 0
              ? "History: -"
              : `History: ${historyPosition} / ${historyTotal}`}
          </div>
          <Button
            onClick={clearHistory}
            ariaLabel="Reset history"
            disabled={!canResetHistory || loading}
            className="px-1.5 sm:px-2 py-1 text-[8px] sm:text-[9px]"
          >
            RESET
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-2 sm:mt-5 relative z-10 px-2 pb-1 sm:pb-2">
          <Button
            onClick={goPrevious}
            ariaLabel="Load previous pokemon"
            disabled={!canGoBack || loading}
            className="px-3.5 sm:px-4 py-2"
          >
            PREV
          </Button>
          <Button
            onClick={goRandom}
            ariaLabel="Load random pokemon"
            disabled={loading}
            className="px-3.5 sm:px-4 py-2"
          >
            RANDOM
          </Button>
          <Button
            onClick={goNext}
            ariaLabel="Load next pokemon"
            disabled={!canGoForward || loading}
            className="px-3.5 sm:px-4 py-2"
          >
            NEXT
          </Button>
        </div>

        <div className="explorer-orbitron absolute bottom-3 sm:bottom-4 right-3 sm:right-5 hidden sm:flex text-[9px] sm:text-[10px] text-white/30 tracking-[0.18em] sm:tracking-[0.2em] z-20 items-center gap-1.5">
          <span className="explorer-arrow inline-block">↕</span>
          SCROLL
        </div>
      </article>
    </section>
  );
}
