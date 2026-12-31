// Shared subpage interactions: tab groups (install OS, shortcut OS) and copy buttons.
(() => {
  // Tab groups: [data-tab-group] containing [role="tab"][data-tab] and [data-tab-panel]
  document.querySelectorAll("[data-tab-group]").forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"][data-tab]')];
    const panels = [...group.querySelectorAll("[data-tab-panel]")];
    function activate(key) {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === key)));
      panels.forEach((p) => { p.hidden = p.dataset.tabPanel !== key; });
    }
    tabs.forEach((tab) => tab.addEventListener("click", () => activate(tab.dataset.tab)));
  });

  // Copy buttons on code blocks
  document.querySelectorAll(".pg-code-wrap").forEach((wrap) => {
    const pre = wrap.querySelector("pre");
    const btn = wrap.querySelector(".pg-copy");
    if (!pre || !btn) return;
    btn.addEventListener("click", async () => {
      const text = pre.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = "Copy"; }, 1400);
      } catch {
        btn.textContent = "Select to copy";
        setTimeout(() => { btn.textContent = "Copy"; }, 1600);
      }
    });
  });
})();
