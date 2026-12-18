// "Back to all games" button, shared by every game.
// Usage in a game's index.html: <script src="../../shared/home.js" defer></script>
// Put an element with a data-hub-home attribute where the button should go;
// without one, the button floats in the top-left corner.
(() => {
  const hub = new URL("../", document.currentScript.src).href;   // shared/ sits in the hub root
  const place = () => {
    const a = document.createElement("a");
    a.href = hub;
    a.textContent = "🏠 כל המשחקים";
    a.dir = "rtl";
    a.style.cssText = "display:inline-block;padding:8px 16px;border-radius:999px;background:#fff;color:#2b2b52;" +
      "font:bold 16px Rubik,Arial,sans-serif;text-decoration:none;box-shadow:0 3px 0 rgba(0,0,0,.15);z-index:1000;";
    const slot = document.querySelector("[data-hub-home]");
    if (slot) slot.replaceWith(a);
    else { a.style.position = "fixed"; a.style.top = "10px"; a.style.left = "10px"; a.style.opacity = ".9"; document.body.appendChild(a); }
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", place) : place();
})();
