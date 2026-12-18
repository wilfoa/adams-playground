# המשחקים שלנו · Learning games

Learning games for kids, collected in one static site. The UI is in Hebrew.
`index.html` is the home page and lets the player pick a game.

| Game | Folder | What it teaches |
|---|---|---|
| משחק המילים (Word Match) | `games/word-match/` | English vocabulary: match a word to its picture |
| הגנת המילים (Spell Defense) | `games/spell-defense/` | Spelling in Hebrew and English. Imported from `wilfoa/ex-spell-otion` with its history. |
| על המשמר! (On Guard) | `games/on-guard/` | Chess: spotting threats. Imported from `wilfoa/on-guard` with its history. |

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080   # http://127.0.0.1:8080
```

## Add a game

1. Put the game in `games/<id>/`. It needs its own `index.html` and must use relative paths only.
2. Add an entry to `games.js`: `id` (the folder name), `title`, `desc`, `icon`, `color`, `tags`.
3. Add the 🏠 "all games" button to the game's `index.html`:
   ```html
   <script src="../../shared/home.js" defer></script>
   ```
   The button floats in the top-left corner. To place it yourself, put `<span data-hub-home></span>` where it should go.
4. If the game has tests, add a job to `.github/workflows/tests.yml` with `working-directory: games/<id>`.

## Deploy

GitHub Pages serves the root of `main` as is. There is no build step, and `.nojekyll` is present.
