"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface Grecaptcha {
  ready(callback: () => void): void;
  render(container: HTMLElement, options: { sitekey: string; size: "normal" | "compact" }): number;
}
declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

/** The width of Google's normal checkbox. It can't shrink, but there is a compact one. */
const NORMAL_WIDTH = 304;

/**
 * The "I'm not a robot" checkbox. Google adds a hidden "g-recaptcha-response" field to the form around it.
 * Each token works once, so mount a new one after every answer from the server.
 */
export function Recaptcha({ siteKey }: { siteKey?: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "ready" || !siteKey || !holder.current) return;
    // Google refuses to draw twice in one element, so each run of this effect gets its own.
    const box = document.createElement("div");
    holder.current.append(box);
    const size = holder.current.clientWidth < NORMAL_WIDTH ? "compact" : "normal";
    window.grecaptcha?.ready(() => {
      if (box.isConnected) window.grecaptcha?.render(box, { sitekey: siteKey, size });
    });
    return () => box.remove();
  }, [status, siteKey]);

  return (
    <div className="recaptcha">
      <div ref={holder} />
      {siteKey && (
        <Script
          src="https://www.google.com/recaptcha/api.js?render=explicit"
          strategy="lazyOnload"
          onReady={() => setStatus("ready")}
          onError={() => setStatus("failed")}
        />
      )}
      {(status === "failed" || !siteKey) && (
        <p role="alert" className="error">
          The &quot;I&apos;m not a robot&quot; box didn&apos;t load. An ad blocker may be stopping it.
        </p>
      )}
    </div>
  );
}
