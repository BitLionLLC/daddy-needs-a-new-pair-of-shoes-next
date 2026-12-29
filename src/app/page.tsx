import Image from "next/image";
import { FeedbackForm } from "@/components/feedback-form";
import { Game } from "@/components/game";
import { HeroStage } from "@/components/hero-stage";
import { RailMember } from "@/components/sprites";
import { site } from "@/config";

const FRIENDS = [
  { id: "emotional_support_goose", name: "Emotional Support Goose", text: "Eats your first seven. Then it turns on you." },
  { id: "your_ex", name: "Your Ex", text: "Pays you to keep going when you should stop." },
  { id: "accountant", name: "Your Accountant", text: "Doubles your money, if you quit early." },
  { id: "local_wizard", name: "Local Wizard (Unemployed)", text: "Doubles your Heat, and is available immediately." },
];

export default function Home() {
  const { playable, steamUrl } = site;
  return (
    <>
      <header className="hero">
        <nav aria-label="Main">
          <a href="#trailer">Trailer</a>
          {playable && <a href="#play">Play</a>}
          <a href="#feedback">Feedback</a>
        </nav>
        <div className="hero-words">
          <h1>
            <Image src="/art/logo.png" alt={site.name} width={1280} height={273} preload unoptimized />
          </h1>
          <p>Your dad is barefoot. Roll dice until he isn&apos;t.</p>
          <div className="buttons">
            {steamUrl && (
              <a className="button button-red" href={steamUrl}>
                Get it on Steam
              </a>
            )}
            {playable && (
              <a className={`button ${steamUrl ? "button-plain" : "button-red"}`} href="#play">
                Play the free alpha
              </a>
            )}
            <a className="button button-plain" href="#trailer">
              Watch the trailer
            </a>
          </div>
        </div>
        <HeroStage />
      </header>

      <main>
        <section id="trailer" className="band trailer">
          <h2>He needs eight pairs. He has two dice.</h2>
          <video controls playsInline preload="metadata" poster="/media/poster.png" width={1920} height={1080} aria-label="Game trailer, 39 seconds">
            <source src="/media/trailer.mp4" type="video/mp4" />
          </video>
          <p className="lede">
            Every roll makes the pot bigger. Bank it and the money is safe. Roll again and it could double. Or you could roll the S-word,
            and lose it all. You don&apos;t need to know craps, and there is no real money, ever.
          </p>
        </section>

        {playable && (
          <section id="play" className="band play">
            <h2>Play the whole game, right here</h2>
            <p className="lede">
              This is the alpha, with nothing held back: eight pairs of shoes, 24 friends, four bosses, and endless mode. Some friends,
              dice, and harder difficulties have to be earned. Please break something, then tell us about it.
            </p>
            <Game />
          </section>
        )}

        <section className="band friends">
          <h2>Bring terrible friends</h2>
          <p className="lede">Up to five people lean on the rail, and each one bends the rules. There are 24 of them.</p>
          <ul>
            {FRIENDS.map(({ id, name, text }) => (
              <li key={id}>
                <RailMember id={id} />
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="feedback" className="band talk">
          <h2>Tell us how it went</h2>
          {playable && (
            <p className="lede">
              Found a bug? Press Feedback in the game&apos;s menu to copy a report, then paste it here and say what happened.
            </p>
          )}
          <FeedbackForm recaptchaSiteKey={process.env.NEXT_RECAPTCHA_SITE_KEY} />
        </section>
      </main>

      <footer>
        <p>Made by BitLion. This is not real gambling: no real money, no ads, and no loot boxes.</p>
        {playable && <a href="/game/LICENSES.txt">Made with Godot Engine. Licenses</a>}
      </footer>
    </>
  );
}
