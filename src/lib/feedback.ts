/** What a player can say, and the limits on it. Used by the form and the server. */
export const KINDS = {
  love: "I liked something",
  bug: "Something broke",
  idea: "I have an idea",
};
export type Kind = keyof typeof KINDS;

/** Room for a report from the game, which lists up to 20 runs and 10 errors. */
export const MAX_MESSAGE = 12_000;
export const MAX_EMAIL = 254;

export const isKind = (value: string): value is Kind => Object.hasOwn(KINDS, value);
