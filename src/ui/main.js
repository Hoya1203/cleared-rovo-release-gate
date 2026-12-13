/**
 * Custom UI entry for the Jira issue panel.
 *
 * Bundled with esbuild into static/app/main.js. The bridge must come from the bundle:
 * Forge serves panel resources under a CSP that does not allow loading it from a CDN.
 */
import { invoke } from "@forge/bridge";

const MARK = { satisfied: "✓", contradicted: "✕", stale: "!", missing: "?", waived: "–" };

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function render(data) {
  const gate = document.getElementById("gate");
  const ready = Boolean(data?.gate?.ready);
  gate.textContent = ready ? "READY" : "BLOCKED";
  gate.className = `pill ${ready ? "ready" : "blocked"}`;

  const criteria = data?.gate?.criteria ?? [];
  document.getElementById("criteria").innerHTML = criteria
    .map(
      (c) => `<li class="v-${c.verdict}">
        <span class="mark">${MARK[c.verdict] ?? "·"}</span>
        <span><span>${c.id}. ${escapeHtml(c.text)}</span>
        <div class="why">${c.verdict} — ${escapeHtml(c.reason)}</div></span>
      </li>`,
    )
    .join("");

  const hint = document.getElementById("hint");
  if (criteria.length === 0) {
    hint.textContent = "No acceptance criteria found. Add a checklist (- [ ] ...) to the description.";
  }

  document.getElementById("receipt").textContent = data?.receipt
    ? `receipt #${data.receipt.seq} · ${data.receipt.hash.slice(0, 32)}… · chain ${data.chain?.ok ? "verified" : "broken"}`
    : "";
}

(async () => {
  try {
    render(await invoke("getReadiness"));
  } catch (err) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="error">${escapeHtml(err?.message ?? String(err))}</div>`,
    );
  }
})();
