import type { CSSProperties } from "react";

const vars = (values: Record<string, string | number>) => values as CSSProperties;

export const MOODS = { hopeful: 0, proud: 1, sweating: 2, ascending: 3, devastated: 4, newShoes: 5 };
export type Mood = keyof typeof MOODS;

/** Dad. `pairs` is what he wears: 0 is barefoot, 1 to 8 are the shoes in game order. */
export function Dad({ mood = "hopeful", pairs = 0 }: { mood?: Mood; pairs?: number }) {
  return (
    <div className="dad" role="img" aria-label={pairs ? "Dad, in new shoes" : "Dad, barefoot"}>
      <div className="dad-body" style={vars({ "--frame": MOODS[mood] * 2 })} />
      <div className="dad-feet" style={vars({ "--frame": pairs })} />
    </div>
  );
}

/** Someone leaning on the rail. They react when pointed at. */
export function RailMember({ id }: { id: string }) {
  return <div className="member" style={{ backgroundImage: `url(/art/rail_${id}.png)` }} aria-hidden />;
}

export function Die({ value }: { value: number }) {
  return <span className="die" style={vars({ "--frame": value })} aria-hidden />;
}
