"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const GAME = "/game/index.html";

/** The web demo. The game is big, so nothing loads until someone asks to play. */
export function Demo() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  async function goFullScreen() {
    try {
      await frame.current!.requestFullscreen();
      frame.current!.focus();
    } catch {
      // iPhones only allow this for videos.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a plain file, not a page of this app
      window.location.assign(GAME);
    }
  }

  return (
    <>
      <div className="table-frame">
        {isPlaying ? (
          <iframe
            ref={frame}
            src={GAME}
            title="Daddy Needs a New Pair of Shoes, web demo"
            allow="autoplay; fullscreen; gamepad"
            // The game only hears the keyboard while it has focus.
            onLoad={() => frame.current?.focus()}
          />
        ) : (
          <>
            <Image src="/media/play.png" alt="" fill sizes="(max-width: 1100px) 100vw, 1100px" />
            <button type="button" className="button button-red button-big" onClick={() => setIsPlaying(true)}>
              Play the demo
            </button>
          </>
        )}
      </div>
      <div className="demo-notes">
        <p>
          <kbd>Space</kbd> rolls, <kbd>B</kbd> banks. Mouse, touch, and gamepads work too. The download is up to 41 MB, and on a phone
          it fits best sideways.
        </p>
        {isPlaying && (
          <button type="button" className="button button-plain" onClick={goFullScreen}>
            Full screen
          </button>
        )}
      </div>
    </>
  );
}
