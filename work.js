// Concept 4 Work section: one tablist drives one light Ecto window through five steps.
// Scoped to #work. It shares no state with the opening (main.js) and adds no scroll or global listeners.
(() => {
  const work = document.getElementById("work");
  if (!work) return;

  const tabs = [...work.querySelectorAll('[role="tab"]')];
  const panel = document.getElementById("work-panel");
  const capNo = document.getElementById("work-cap-no");
  const capTool = document.getElementById("work-cap-tool");
  const caption = document.getElementById("work-caption");
  const focusName = document.getElementById("work-focus");
  const stepNow = document.getElementById("work-step-now");
  const gain = document.getElementById("work-gain");
  const panes = [...work.querySelectorAll(".wk-pane")];

  // focus: the pane that holds Ecto's focus. open: the tool a phone shows at full width
  // (the media panel is not a pane, so step 4 opens none and the terminal keeps focus).
  const STEPS = {
    1: {
      tool: "Agents",
      focus: "codex",
      open: "codex",
      label: "codex",
      caption: "claude keeps fixing the layout while codex waits for your approval to run its test. Answer codex in its own pane; claude is not interrupted.",
      gain: "Answer one agent without stopping the others.",
    },
    2: {
      tool: "Editor",
      focus: "editor",
      open: "editor",
      label: "editor",
      caption: "Cmd-click src/styles/empty-state.css:18:3 in claude’s output. The file opens beside it with git gutter bars against HEAD and clickable language, indent and line-ending chips in the status bar.",
      gain: "Check and edit a change where the agent made it.",
    },
    3: {
      tool: "Browser",
      focus: "browser",
      open: "browser",
      label: "browser pane",
      caption: "Open a browser pane from the command palette. The page title shows in the header, the URL persists across session restore, and target=_blank links stay in the pane. macOS primary; Linux and Windows previews.",
      gain: "See the result without switching apps.",
    },
    4: {
      tool: "Media",
      focus: "claude",
      open: null,
      label: "claude (terminal)",
      caption: "Cmd-click the saved screenshot (or press Cmd+Shift+Alt+M) to inspect PNG, JPEG, WebP or SVG files on the right edge. The terminal keeps focus, so the blue outline stays on claude.",
      gain: "Review a capture while the agent keeps working.",
    },
    5: {
      tool: "Shell",
      focus: "zsh",
      open: "zsh",
      label: "zsh",
      caption: "Scripted illustration. ecto prompt queues input to the pane’s PTY and returns immediately with queued state_change_seq=7 (JSON: queued: true, submitted: false) — confirming admission, not turn completion. Read the pane to verify.",
      gain: "Script agent handoffs with honest admission receipts.",
    },
  };

  function show(step, focusTab) {
    const s = STEPS[step];
    if (!s) return;
    work.dataset.step = String(step);
    tabs.forEach((tab) => {
      const on = Number(tab.dataset.step) === step;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    panel.setAttribute("aria-labelledby", `work-tab-${step}`);
    panes.forEach((pane) => {
      pane.classList.toggle("is-focus", pane.dataset.pane === s.focus);
      pane.classList.toggle("is-open", pane.dataset.pane === s.open);
    });
    capNo.textContent = String(step).padStart(2, "0");
    capTool.textContent = s.tool;
    caption.textContent = s.caption;
    focusName.textContent = s.label;
    if (gain) gain.textContent = s.gain;
    stepNow.textContent = String(step);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(Number(tab.dataset.step), false));
    tab.addEventListener("keydown", (event) => {
      let next = -1;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      show(Number(tabs[next].dataset.step), true);
    });
  });

  show(1, false);
})();
