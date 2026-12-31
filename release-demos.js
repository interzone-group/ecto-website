// Interactive 0.1.1 demos: Pull Request panel, Usage window and 3-lane Themes.
// Scoped strictly to #release-011; no global listeners.
(() => {
  const root = document.getElementById("release-011");
  if (!root) return;

  // 1. Pull request panel tabs + "Send note to agent" Queued -> Sent receipt
  const prTabs = [...root.querySelectorAll("[data-pr-tab]")];
  const prPanes = [...root.querySelectorAll("[data-pr-pane]")];
  prTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.prTab;
      prTabs.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      prPanes.forEach((p) => { p.hidden = p.dataset.prPane !== target; });
    });
  });

  const sendBtn = document.getElementById("pr-send-note");
  const receipt = document.getElementById("pr-receipt");
  const termLog = document.getElementById("pr-term-log");
  let sendCount = 0;
  let sentTimer = null;

  if (sendBtn && receipt && termLog) {
    sendBtn.addEventListener("click", () => {
      sendCount += 1;
      clearTimeout(sentTimer);
      receipt.dataset.state = "queued";
      receipt.textContent = `Queued · admission receipt #${sendCount}`;
      const line = document.createElement("div");
      line.className = "pr-term-line";
      line.innerHTML = `<span class="xk-p">&gt;</span> [PR #142 note] Handle 429 Retry-After header in send.ts`;
      if (termLog.children.length >= 6) termLog.removeChild(termLog.firstElementChild);
      termLog.appendChild(line);

      sentTimer = setTimeout(() => {
        receipt.dataset.state = "sent";
        receipt.textContent = `Sent to claude pane · seq=${6 + sendCount}`;
      }, 420);
    });
  }

  // 2. Usage window provider switcher (Claude, Codex, OpenCode)
  const USAGE = {
    claude: {
      source: "Signed in via local Claude Code session",
      cards: [
        { title: "5-hour window", pct: 42, warn: false, note: "Resets in 2h 18m · local session" },
        { title: "7-day limit", pct: 31, warn: false, note: "All Claude models combined" },
      ],
      rows: [
        ["claude-sonnet-5-6", "148.2k in", "24.1k out"],
        ["claude-fable-5-2", "62.4k in", "9.8k out"],
        ["claude-haiku-5-5", "19.0k in", "3.4k out"],
      ],
    },
    codex: {
      source: "Signed in via local Codex CLI session",
      cards: [
        { title: "5-hour window", pct: 68, warn: true, note: "Resets in 1h 04m · local session" },
        { title: "Weekly allowance", pct: 44, warn: false, note: "Codex workspace tasks" },
      ],
      rows: [
        ["gpt-6.3-astra", "254.4k in", "39.7k out"],
      ],
    },
    opencode: {
      source: "Signed in via local OpenCode configuration",
      cards: [
        { title: "Active provider quota", pct: 24, warn: false, note: "Read from existing OpenCode auth" },
        { title: "Session total", pct: 18, warn: false, note: "Polled while Usage window is open" },
      ],
      rows: [
        ["anthropic/claude-sonnet-5-6", "184.0k in", "29.4k out"],
        ["openai/gpt-6.3-astra", "53.1k in", "11.2k out"],
      ],
    },
  };

  const usTabs = [...root.querySelectorAll("[data-usage-tab]")];
  const usCards = document.getElementById("us-cards");
  const usRows = document.getElementById("us-rows");
  const usSource = document.getElementById("us-source");

  function renderUsage(key) {
    const data = USAGE[key];
    if (!data || !usCards || !usRows || !usSource) return;
    usTabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.usageTab === key)));
    usSource.textContent = data.source;
    usCards.innerHTML = data.cards.map((c) => `
      <div class="us-card">
        <div class="us-label"><span>${c.title}</span><b>${c.pct}%</b></div>
        <div class="us-bar"><div class="us-fill${c.warn ? " is-warn" : ""}" style="width:${c.pct}%"></div></div>
        <p class="us-sub">${c.note}</p>
      </div>
    `).join("");
    usRows.innerHTML = data.rows.map(([m, i, o]) => `
      <tr><td>${m}</td><td>${i}</td><td>${o}</td></tr>
    `).join("");
  }

  usTabs.forEach((btn) => btn.addEventListener("click", () => renderUsage(btn.dataset.usageTab)));
  renderUsage("claude");

  // 3. Three-lane theme switcher (ecto-dark, ecto-light)
  const thBtns = [...root.querySelectorAll("[data-theme-pick]")];
  const thPreview = document.getElementById("th-preview");
  const thToml = document.getElementById("th-toml-val");
  thBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.themePick;
      thBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (thPreview) thPreview.dataset.theme = name;
      if (thToml) thToml.textContent = `theme.name = "${name}"`;
    });
  });
})();
