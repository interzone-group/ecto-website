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
  const panes = [...work.querySelectorAll(".wk-pane")];

  // focus: the pane that holds Ecto's focus. open: the tool a phone shows at full width
  // (the media panel is not a pane, so step 4 opens none and the terminal keeps focus).
  const STEPS = {
    1: {
      tool: "Agents",
      focus: "codex",
      open: "codex",
      label: "codex",
      caption: "claude fixes the layout while codex waits for your approval to run its test. Answer codex; claude keeps going.",
    },
    2: {
      tool: "Editor",
      focus: "editor",
      open: "editor",
      label: "editor",
      caption: "Clicking src/styles/empty-state.css:18:3 in claude’s output opens an editor split beside it, caret at line 18, column 3. The ● marks unsaved edits.",
    },
    3: {
      tool: "Browser",
      focus: "browser",
      open: "browser",
      label: "browser pane",
      caption: "A browser pane shows the local page beside the terminal, with back, forward, reload and a URL bar. It is a first-cut pane, on macOS only.",
    },
    4: {
      tool: "Media",
      focus: "claude",
      open: null,
      label: "claude (terminal)",
      caption: "Clicking the saved screenshot opens it in the media panel on the right edge. The terminal keeps focus, so the blue outline stays on claude.",
    },
    5: {
      tool: "Shell",
      focus: "zsh",
      open: "zsh",
      label: "zsh",
      caption: "Scripted illustration. From a shell pane, ecto list shows the terminal panes in this group and their states; ecto prompt types a request into codex by name.",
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
