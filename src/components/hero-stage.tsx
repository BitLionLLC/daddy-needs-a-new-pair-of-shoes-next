"use client";

import { useState } from "react";
import { Dad, Die, RailMember, type Mood } from "./sprites";

const LEFT = ["retired_magician", "life_coach", "bachelorette_party", "accountant", "your_ex", "emotional_support_goose"];
const RIGHT = ["local_wizard", "shrimp_guy", "tax_exempt_pigeon", "speakerphone", "kid", "snake_handler"];

// All from the game.
const LINES = {
  hopeful: [
    "Take your time. I can feel most of the floor.",
    "I'm a ten and a half. Or a horse size four.",
    "No rush. The parking lot isn't going anywhere.",
    "I found a nickel. With my foot.",
    "This is already my favorite Tuesday.",
    "I clipped my toenails for this.",
  ],
  devastated: [
    "No, no, that was good. That was good.",
    "I didn't need the left one anyway.",
    "That's okay. Ducks are barefoot. Ducks do fine.",
    "My feet didn't see it. I covered their eyes.",
  ],
} satisfies Partial<Record<Mood, string[]>>;

const die = () => 1 + Math.floor(Math.random() * 6);

/** Dad at the rail, with dice to roll. A seven upsets him. */
export function HeroStage() {
  const [dice, setDice] = useState([5, 1]);
  const [mood, setMood] = useState<keyof typeof LINES>("hopeful");
  const [line, setLine] = useState(LINES.hopeful[0]);
  const [rolls, setRolls] = useState(0);

  function roll() {
    const next = [die(), die()];
    const feeling = next[0] + next[1] === 7 ? "devastated" : "hopeful";
    const fresh = LINES[feeling].filter((other) => other !== line);
    setDice(next);
    setMood(feeling);
    setLine(fresh[Math.floor(Math.random() * fresh.length)]);
    setRolls(rolls + 1);
  }

  return (
    <div className="stage">
      <div className="rail rail-left">{LEFT.map((id) => <RailMember key={id} id={id} />)}</div>
      <Dad mood={mood} />
      <div className="rail rail-right">
        <p className="bubble" aria-live="polite">
          {line}
        </p>
        {RIGHT.map((id) => <RailMember key={id} id={id} />)}
      </div>
      <button type="button" className="dice" onClick={roll} aria-label={`Roll the dice. They show ${dice[0]} and ${dice[1]}.`}>
        <span key={rolls} className={rolls ? "dice-pair rolled" : "dice-pair"}>
          <Die value={dice[0]} />
          <Die value={dice[1]} />
        </span>
      </button>
    </div>
  );
}
