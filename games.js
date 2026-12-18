// Everything shown on the home page, grouped into sections.
// To add something: put it in games/<id>/ with its own index.html, add one entry to GAMES
// (section = one of the SECTIONS ids), and add <script src="../../shared/home.js" defer></script>
// to its index.html for the 🏠 button.
const SECTIONS = [
  { id: "play", title: "🎮 משחקים", desc: "לומדים תוך כדי משחק" },
  { id: "create", title: "🎨 יוצרים", desc: "בונים, מצלמים ויוצרים בעצמנו" },
];

const GAMES = [
  {
    id: "word-match",
    section: "play",
    title: "משחק המילים",
    desc: "קוראים מילה באנגלית ומוצאים את התמונה המתאימה",
    icon: "🐱",
    color: "#ff7b54",
    tags: ["אנגלית", "אוצר מילים"],
  },
  {
    id: "spell-defense",
    section: "play",
    title: "הגנת המילים",
    desc: "מפילים רחפנים עם אותיות ובונים מהן מילים – בעברית או באנגלית",
    icon: "🚀",
    color: "#7c5cff",
    tags: ["איות", "עברית", "אנגלית"],
  },
  {
    id: "on-guard",
    section: "play",
    title: "על המשמר!",
    desc: "שחמט: לומדים לזהות איומים ולהגן על הכלים",
    icon: "♞",
    color: "#2f9e44",
    tags: ["שחמט", "חשיבה"],
  },
  {
    id: "stop-motion",
    section: "create",
    title: "סטודיו לסטופ מושן",
    desc: "מצלמים תמונה אחרי תמונה והופכים אותן לסרט",
    icon: "🎬",
    color: "#ff4f3a",
    tags: ["סרטים", "צילום", "יצירה"],
  },
];
