#!/bin/sh
# Exports the whole game from the Godot project into public/game, as a playtest,
# and copies the trailer. Run it after changing the game, then commit the result.
#   npm run update-game
# GAME_DIR and GODOT can point somewhere else.
set -e
cd "$(dirname "$0")/.."
SITE="$PWD"
GAME_DIR="${GAME_DIR:-$SITE/../daddy-needs-a-new-pair-of-shoes-godot}"
GODOT="${GODOT:-/Applications/Godot.app/Contents/MacOS/Godot}"

# Built next door first, so a failed export never leaves half a game behind.
NEW="$(mktemp -d)"
trap 'rm -rf "$NEW"' EXIT
"$GODOT" --headless --path "$GAME_DIR" --import > /dev/null 2>&1
"$GODOT" --headless --path "$GAME_DIR" --export-release "Web playtest" "$NEW/index.html"
# Godot's license asks for its notice to travel with the game.
"$GODOT" --headless --path "$GAME_DIR" --script res://tools/write_licenses.gd -- "$NEW/LICENSES.txt" > /dev/null
for file in index.html index.js index.wasm index.pck LICENSES.txt; do
	test -s "$NEW/$file" || { echo "The export is missing $file" >&2; exit 1; }
done

mkdir -p public/game public/media
cp "$NEW"/* public/game/
cp "$GAME_DIR/store/trailer.mp4" public/media/trailer.mp4
ls -l public/game public/media
