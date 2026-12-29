# Daddy Needs a New Pair of Shoes: website

The site for the game in `../daddy-needs-a-new-pair-of-shoes-godot`: a trailer, the alpha to play in the browser, and a feedback form.

```bash
npm install
npm run dev
```

## Feedback email

The form sends mail with nodemailer. Copy `.env.example` to `.env.local` and fill in `SMTP_USER` and `SMTP_PASS`, plus the two reCAPTCHA keys (v2 checkbox), without which nothing is sent. On the live site, set the same values in the host's settings.

## Updating the game or trailer

Exports the "Web playtest" preset (the whole game, plus a Feedback button) into `public/game` and copies `store/trailer.mp4`. Needs Godot and its export templates.

```bash
npm run update-game
```

## When the game is on Steam

1. In `src/config.ts`, set `steamUrl`, and set `playable` to `false`.
2. Delete `public/game`, so the alpha can't be opened by its address either.
