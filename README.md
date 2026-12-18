# מגרש המשחקים · The Playground

Learning games and creative tools for kids, collected in one static site. The UI is in Hebrew.
`index.html` is the home page. It groups everything into sections (🎮 games, 🎨 create) and lets the player pick.

| Item | Folder | Section | What it does |
|---|---|---|---|
| משחק המילים (Word Match) | `games/word-match/` | play | English vocabulary: match a word to its picture. Words are pre-recorded in `audio/` by `tools/make-audio.sh` (Piper, US female voice). |
| הגנת המילים (Spell Defense) | `games/spell-defense/` | play | Spelling in Hebrew and English. Imported from `wilfoa/ex-spell-otion` with its history. |
| על המשמר! (On Guard) | `games/on-guard/` | play | Chess: spotting threats. Imported from `wilfoa/on-guard` with its history. |
| סטודיו לסטופ מושן (Stop Motion Studio) | `games/stop-motion/` | create | Turns a series of photos into a video, all in the browser. |

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080   # http://127.0.0.1:8080
```

## Add a game or tool

1. Put the game in `games/<id>/`. It needs its own `index.html` and must use relative paths only.
2. Add an entry to `GAMES` in `games.js`: `id` (the folder name), `section` (an id from `SECTIONS`), `title`, `desc`, `icon`, `color`, `tags`. A new kind of item gets a new entry in `SECTIONS`.
3. Add the 🏠 "all games" button to the game's `index.html`:
   ```html
   <script src="../../shared/home.js" defer></script>
   ```
   The button floats in the top-left corner. To place it yourself, put `<span data-hub-home></span>` where it should go.
4. If the game has tests, add a job to `.github/workflows/tests.yml` with `working-directory: games/<id>`.

## Deploy

GitHub Pages serves the root of `main` as is. There is no build step, and `.nojekyll` is present.
