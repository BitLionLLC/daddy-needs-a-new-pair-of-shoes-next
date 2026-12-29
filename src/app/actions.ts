"use server";

import { headers } from "next/headers";
import { isKind, KINDS, MAX_EMAIL, MAX_MESSAGE, type Kind } from "@/lib/feedback";
import { mailOwner } from "@/lib/mail";
import { isHuman } from "@/lib/recaptcha";

export interface FeedbackState {
  status: "idle" | "sent" | "error";
  error?: string;
  /** Goes up with every answer, so the form can tell two answers apart. */
  attempt: number;
  /** What was typed, given back if it wasn't sent. */
  values: { kind: Kind; message: string; email: string };
}

const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;
// Kept in memory, so each server counts on its own. It slows a flood down; it is not a wall.
const recent = new Map<string, number[]>();

function isFlooding(visitor: string): boolean {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times[times.length - 1] > WINDOW_MS) recent.delete(key);
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS);
  if (times.length >= LIMIT) return true;
  recent.set(visitor, [...times, now]);
  return false;
}

export async function sendFeedback(previous: FeedbackState, form: FormData): Promise<FeedbackState> {
  const read = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const kind = read("kind");
  const message = read("message");
  const email = read("email");

  const attempt = previous.attempt + 1;
  const values = { kind: isKind(kind) ? kind : ("love" as const), message, email };
  const refuse = (error: string): FeedbackState => ({ status: "error", error, attempt, values });
  const sent: FeedbackState = { status: "sent", attempt, values: { kind: values.kind, message: "", email: "" } };

  // People can't see this field. Bots fill it in, and are told it worked.
  if (read("website")) return sent;

  if (!isKind(kind)) return refuse("Pick what kind of feedback it is.");
  if (!message) return refuse("Write a message first.");
  // Browsers count a line break as one character and send two.
  if (message.replaceAll("\r\n", "\n").length > MAX_MESSAGE) return refuse(`Keep it under ${MAX_MESSAGE} characters.`);
  if (email && (email.length > MAX_EMAIL || !/^[^\s@,;:<>"()[\]\\]+@[^\s@,;:<>"()[\]\\]+\.[^\s@,;:<>"()[\]\\]+$/.test(email)))
    return refuse("That email address doesn't look right. You can also leave it empty.");

  const token = read("g-recaptcha-response");
  if (!token) return refuse("Tick the \"I'm not a robot\" box first.");

  const request = await headers();
  if (isFlooding(request.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"))
    return refuse("That's a lot of feedback. Try again in ten minutes.");

  try {
    if (!(await isHuman(token))) return refuse("The robot check ran out. Tick the box again, then send.");
  } catch (error) {
    console.error("[feedback] robot check failed:", (error as Error).message);
    return refuse("The robot check isn't working. Your message is still here, so please try again in a bit.");
  }

  const start = message.replace(/\s+/g, " ");
  try {
    await mailOwner({
      subject: `[Shoes] ${KINDS[kind]}: ${start.length > 60 ? `${start.slice(0, 60)}…` : start}`,
      text: [message, "", "--", `Kind: ${KINDS[kind]}`, `Reply to: ${email || "not given"}`, `Browser: ${request.get("user-agent") ?? "unknown"}`].join("\n"),
      replyTo: email || undefined,
    });
  } catch (error) {
    // SMTP replies can quote addresses, so when there is a code, only that is logged.
    console.error("[feedback] not sent:", (error as { code?: string }).code ?? (error as Error).message);
    return refuse("It didn't send. Your message is still here, so please try again in a bit.");
  }
  return sent;
}
