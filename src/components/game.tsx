"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const GAME = "/game/index.html";

// Not in TypeScript's own list yet, and missing from some browsers.
type Extras = {
  keyboard?: { lock(keys: string[]): Promise<void>; unlock(): void };
};
type Turnable = ScreenOrientation & { lock?: (to: string) => Promise<void> };

/** The game only hears the keyboard while its canvas has focus. Focusing the frame isn't enough. */
function focusGame(frame: HTMLIFrameElement | null) {
  frame?.contentDocument?.getElementById("canvas")?.focus({ preventScroll: true });
}

/** The whole game, as a playtest. It is big, so nothing loads until someone asks to play. */
export function Game() {
  const table = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Covers the page instead, where the browser has no full screen for games. iPhones only have it for videos.
  const [isCovering, setIsCovering] = useState(false);

  // The page behind must not scroll while the game covers it.
  useEffect(() => {
    document.documentElement.classList.toggle("is-covered", isCovering);
    return () => document.documentElement.classList.remove("is-covered");
  }, [isCovering]);

  // Full screen can also start from inside the game, with F or its options, and end with Esc.
  useEffect(() => {
    function onChange() {
      const { keyboard } = navigator as Navigator & Extras;
      if (table.current?.contains(document.fullscreenElement)) {
        // Esc pauses the game, so leaving takes a long press of it. This is how Chrome and Edge do that.
        keyboard?.lock(["Escape"]).catch(() => {});
        // Turns phones sideways. Computers and some browsers refuse, which is fine.
        (screen.orientation as Turnable | undefined)?.lock?.("landscape").catch(() => {});
      } else {
        keyboard?.unlock();
      }
      focusGame(frame.current);
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function goFullScreen() {
    setIsPlaying(true);
    try {
      // The table, not the game in it, so that this also works before the game is there.
      // The option is how Safari and Firefox make leaving take a long press of Esc.
      const options: FullscreenOptions & { keyboardLock: string } = { keyboardLock: "browser" };
      await table.current!.requestFullscreen(options);
    } catch {
      setIsCovering(true);
      focusGame(frame.current);
    }
  }

  return (
    <>
      <div ref={table} className={isCovering ? "table-frame covering" : "table-frame"}>
        {isPlaying ? (
          <iframe
            ref={frame}
            src={GAME}
            title="Daddy Needs a New Pair of Shoes, alpha"
            // The clipboard is for the bug report its Feedback button copies.
            allow="autoplay; fullscreen; gamepad; clipboard-write"
            onLoad={() => focusGame(frame.current)}
          />
        ) : (
          <>
            <Image src="/media/play.png" alt="" fill sizes="(max-width: 1100px) 100vw, 1100px" />
            <div className="play-buttons">
              <button type="button" className="button button-red button-big" onClick={() => setIsPlaying(true)}>
                Play the alpha
              </button>
              <button type="button" className="button button-plain" onClick={goFullScreen}>
                Play full screen
              </button>
            </div>
          </>
        )}
        {isCovering && (
          <button type="button" className="button button-plain uncover" onClick={() => setIsCovering(false)} aria-label="Leave full screen">
            ×
          </button>
        )}
      </div>
      <div className="play-notes">
        <p>
          <kbd>Space</kbd> rolls, <kbd>B</kbd> banks, <kbd>F</kbd> goes full screen. To leave full screen, press <kbd>F</kbd> again or
          hold <kbd>Esc</kbd>. Mouse, touch, and gamepads work too. The download is up to 41 MB, and on a phone
          it fits best sideways. Your progress is saved in this browser.
        </p>
        {isPlaying && (
          <button type="button" className="button button-red" onClick={goFullScreen}>
            Full screen
          </button>
        )}
      </div>
    </>
  );
}
