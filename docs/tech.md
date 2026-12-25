# Technical overview

Kilnwhirl uses the Game Creator Phaser 2D JavaScript starter, Phaser 3.90 with the Canvas renderer, and Vite. All runtime assets are local. Vite uses relative paths. Publishing uses Game Publisher v8.

## State and timing

GameState owns the round and storage. The three tiers contain 4, 5 and 6 complete rotations respectively. Each rotation has six equally spaced sector midpoints. Patterns.js enumerates binary routes without three consecutive identical lanes and requires a switch after the first and before the last mark. Each next plate starts in the previous plate’s final correct lane. Adjacent decisions are at least 833 ms apart. Every sector offers exactly one safe mark, and switching has no cooldown. The brief brush tween follows the accepted input immediately.

main.js samples elapsed time before processing input. GameState judges every crossed midpoint, including across long frames, then handles the plate boundary. A completed run updates the local high score. Visibility loss or blur pauses play. The game reads and writes only the locale, muted and best values under pg:kilnwhirl:.

## Display and audio

The single Phaser scene owns a square 1080-unit canvas texture. The art module caches porcelain, shadows, highlights and brushwork, then rotates the plate and markers together. The HTML interface handles menus and the HUD, using CSS safe-area insets, keyboard-focusable native buttons and two bundled language catalogs. The title previews the opening pattern. All gestures and keys go through one set of handlers. New runs reuse the same scene without accumulating listeners.

Audio subscribes to EventBus. It starts after a user gesture and uses one master gain for a local MP3 bed and original synthesized effects. Audio and storage failures do not block play.

## Verification

The default npm test command launches a temporary development server. GAME_URL can select another local build. The query ?qa selects a fixed seed and manual time for repeatable QA. window.advanceTime(ms) advances the simulation, and window.render_game_to_text() exposes a JSON snapshot. The normal entry uses a random seed and a real clock. The offline packager inlines the single Vite bundle, music, styles, fonts and license texts in a separate HTML file.

## Licenses

The Vite HTML transform uses scripts/licenses.mjs to compare each shipped notice with the installed package and embed all notices as readable text inside a native dialog. The standalone packager checks the distribution against the same sources and keeps the dialog intact. No network request is needed to read the notices. The title button and close control follow the selected language. License text stays in the original language.
