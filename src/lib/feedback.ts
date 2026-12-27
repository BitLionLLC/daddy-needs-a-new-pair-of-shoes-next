/** What a player can say, and the limits on it. Used by the form and the server. */
export const KINDS = {
  love: "I liked something",
  bug: "Something broke",
  idea: "I have an idea",
};
export type Kind = keyof typeof KINDS;

export const MAX_MESSAGE = 4000;
export const MAX_EMAIL = 254;

export const isKind = (value: string): value is Kind => Object.hasOwn(KINDS, value);
