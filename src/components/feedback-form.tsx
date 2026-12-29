"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendFeedback, type FeedbackState } from "@/app/actions";
import { KINDS, MAX_EMAIL, MAX_MESSAGE, type Kind } from "@/lib/feedback";
import { Recaptcha } from "./recaptcha";
import { Dad, type Mood } from "./sprites";

const MOOD_FOR: Record<Kind, Mood> = { love: "proud", bug: "sweating", idea: "hopeful" };
const START: FeedbackState = { status: "idle", attempt: 0, values: { kind: "love", message: "", email: "" } };

export function FeedbackForm({ recaptchaSiteKey }: { recaptchaSiteKey?: string }) {
  const [state, action, isPending] = useActionState(sendFeedback, START);
  const [kind, setKind] = useState<Kind>("love");
  // The answer someone has moved on from, by asking to write another message.
  const [dismissed, setDismissed] = useState(0);
  const answer = useRef<HTMLParagraphElement>(null);
  const isSent = state.status === "sent" && dismissed !== state.attempt;

  useEffect(() => {
    if (state.attempt) answer.current?.focus();
  }, [state.attempt]);

  return (
    <div className="feedback">
      <Dad mood={isSent ? "newShoes" : MOOD_FOR[kind]} pairs={isSent ? 4 : 0} />
      {isSent ? (
        <div className="slip">
          <p ref={answer} tabIndex={-1} role="status" className="slip-title">
            Sent. Thank you!
          </p>
          <p>Dad read it out loud to the crocodiles.</p>
          <button
            type="button"
            className="button button-plain"
            onClick={() => {
              setKind("love");
              setDismissed(state.attempt);
            }}
          >
            Send another
          </button>
        </div>
      ) : (
        // A new key puts back what was typed, since React empties a form after sending it. It also resets the reCAPTCHA.
        <form key={state.attempt} action={action} className="slip">
          <fieldset>
            <legend>What is it?</legend>
            {(Object.keys(KINDS) as Kind[]).map((id) => (
              <label key={id} className="choice">
                <input
                  type="radio"
                  name="kind"
                  value={id}
                  defaultChecked={id === (state.status === "error" ? state.values.kind : "love")}
                  onChange={() => setKind(id)}
                />
                <span>{KINDS[id]}</span>
              </label>
            ))}
          </fieldset>
          <label htmlFor="message">Your message</label>
          <textarea id="message" name="message" rows={6} required maxLength={MAX_MESSAGE} defaultValue={state.values.message} />
          <label htmlFor="email">
            Your email <span className="optional">(optional, only used to reply)</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={MAX_EMAIL} defaultValue={state.values.email} />
          <div className="trap" aria-hidden>
            <label htmlFor="website">Leave this empty</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <Recaptcha siteKey={recaptchaSiteKey} />
          {state.status === "error" && (
            <p ref={answer} tabIndex={-1} role="alert" className="error">
              {state.error}
            </p>
          )}
          <button type="submit" className="button button-red" disabled={isPending}>
            {isPending ? "Sending..." : "Send feedback"}
          </button>
          <p className="fine-print">Your browser&apos;s name and version are sent along, to help with bugs.</p>
        </form>
      )}
    </div>
  );
}
