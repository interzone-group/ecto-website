// Visual expansion, section 02: "Go to next pane that needs you", shown as a page button.
// Ecto's order (next_pane_needs_you): Waiting, then Attention, Failed, Finished; each press advances
// from the current pane. Working panes are skipped. Scoped to #states; no scroll or global listeners.
(() => {
  const win = document.getElementById("xs-win");
  const button = document.getElementById("xs-next");
  const out = document.getElementById("xs-next-out");
  if (!win || !button || !out) return;

  const panes = [...win.querySelectorAll(".xs-pane")];
  const ORDER = [
    { pane: "codex", word: "waiting for input" },
    { pane: "pi", word: "needs attention" },
    { pane: "opencode", word: "finished" },
  ];
  let index = -1;

  function focus(name, word) {
    win.dataset.focus = name;
    panes.forEach((pane) => pane.classList.toggle("is-focus", pane.dataset.pane === name));
    out.innerHTML = "";
    out.append("Focus in Ecto: ");
    const b = document.createElement("b");
    b.textContent = name;
    out.append(b, `, ${word}`);
  }

  // Three presses visit the three panes that need you; a fourth starts the illustration again
  // from claude rather than guessing how viewing a pane changes its mark.
  const label = button.querySelector("span");
  const LABEL = label.textContent;
  button.addEventListener("click", () => {
    index += 1;
    if (index >= ORDER.length) {
      index = -1;
      focus("claude", "working");
      label.textContent = LABEL;
      return;
    }
    focus(ORDER[index].pane, ORDER[index].word);
    if (index === ORDER.length - 1) label.textContent = "Start again from claude";
  });
})();
