// The game list shown on the home page.
// To add a game: put it in games/<id>/ with its own index.html, add one entry here,
// and add <script src="../../shared/home.js" defer></script> to its index.html for the 🏠 button.
const GAMES = [
  {
    id: "word-match",
    title: "משחק המילים",
    desc: "קוראים מילה באנגלית ומוצאים את התמונה המתאימה",
    icon: "🐱",
    color: "#ff7b54",
    tags: ["אנגלית", "אוצר מילים"],
  },
  {
    id: "spell-defense",
    title: "הגנת המילים",
    desc: "מפילים רחפנים עם אותיות ובונים מהן מילים – בעברית או באנגלית",
    icon: "🚀",
    color: "#7c5cff",
    tags: ["איות", "עברית", "אנגלית"],
  },
  {
    id: "on-guard",
    title: "על המשמר!",
    desc: "שחמט: לומדים לזהות איומים ולהגן על הכלים",
    icon: "♞",
    color: "#2f9e44",
    tags: ["שחמט", "חשיבה"],
  },
];
