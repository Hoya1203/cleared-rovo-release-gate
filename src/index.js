/**
 * Forge entry points for Cleared.
 *
 * - ui-resolver: feeds the Jira issue panel (custom UI, static/app)
 * - get-ship-readiness / record-evidence / list-blockers / waive-criterion:
 *   action modules that are also exposed as Rovo MCP tools and used by the Rovo agent.
 *
 * All gate logic lives in src/core (pure, tested with `npm test`). This file only moves
 * data between Jira, Forge storage and that engine.
 */
import ResolverImport from "@forge/resolver";
import { asApp, route } from "@forge/api";
import { kvs } from "@forge/kvs";

import { addEvidence, emptyState, evaluate, waiveCriterion as applyWaiver } from "./core/gate.js";
import { appendReceipt, verifyChain } from "./core/receipt.js";

const STALE_DAYS = 14;

// ---------------------------------------------------------------- Jira helpers

/** Flatten Atlassian Document Format into plain text (paragraphs and list items survive). */
export function adfToText(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (node.type === "text") return node.text ?? "";
  const children = (node.content ?? []).map(adfToText);
  switch (node.type) {
    case "paragraph":
    case "heading":
      return `${children.join("")}\n`;
    case "listItem":
      return `- ${children.join("").trim()}\n`;
    case "bulletList":
    case "orderedList":
      return children.join("");
    case "hardBreak":
      return "\n";
    case "codeBlock":
      return `${children.join("")}\n`;
    default:
      return children.join("");
  }
}

async function fetchIssue(issueKey) {
  const res = await asApp().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description`);
  if (!res.ok) {
    throw new Error(`Jira returned ${res.status} for ${issueKey}`);
  }
  const data = await res.json();
  return {
    key: data.key,
    summary: data.fields?.summary ?? "",
    description: adfToText(data.fields?.description),
  };
}

async function loadState(issueKey) {
  const stored = await kvs.get(`cleared:${issueKey}`);
  if (stored) return stored;
  const issue = await fetchIssue(issueKey);
  return emptyState(issue.key, issue.description);
}

async function saveState(state) {
  await kvs.set(`cleared:${state.issueKey}`, state);
  return state;
}

function gateFor(state) {
  const result = evaluate(state, { now: Date.now(), staleDays: STALE_DAYS });
  const receipts = appendReceipt(state.receipts ?? [], result, {
    issuedAt: new Date().toISOString(),
    issuedBy: "cleared",
  });
  return { result, receipts };
}

async function readiness(issueKey) {
  const issue = await fetchIssue(issueKey);
  const state = await loadState(issue.key);
  const { result, receipts } = gateFor(state);
  const next = await saveState({ ...state, receipts });
  return {
    issueKey: issue.key,
    summary: issue.summary,
    gate: result,
    receipt: next.receipts[next.receipts.length - 1],
    chain: verifyChain(next.receipts),
  };
}

// ---------------------------------------------------------------- UI resolver

const Resolver = ResolverImport?.default ?? ResolverImport;
const resolver = new Resolver();

resolver.define("getReadiness", async (req) => {
  const issueKey = req.context.extension.issue.key;
  return readiness(issueKey);
});

resolver.define("recordEvidence", async (req) => {
  const issueKey = req.context.extension.issue.key;
  const state = await loadState(issueKey);
  const next = addEvidence(state, req.payload, {
    recordedAt: new Date().toISOString(),
    recordedBy: req.context.accountId ?? "unknown",
  });
  await saveState(next);
  return readiness(issueKey);
});

resolver.define("waive", async (req) => {
  const issueKey = req.context.extension.issue.key;
  const state = await loadState(issueKey);
  const next = applyWaiver(state, {
    ...req.payload,
    waivedBy: req.context.accountId ?? "unknown",
    waivedAt: new Date().toISOString(),
  });
  await saveState(next);
  return readiness(issueKey);
});

export const uiResolver = resolver.getDefinitions();

// ---------------------------------------------------------------- Rovo actions

export async function getShipReadiness(payload) {
  if (!payload?.issueKey) return { error: "issueKey is required" };
  const data = await readiness(payload.issueKey);
  return {
    issueKey: data.issueKey,
    summary: data.summary,
    ready: data.gate.ready,
    criteria: data.gate.criteria.map((c) => ({
      id: c.id,
      text: c.text,
      verdict: c.verdict,
      reason: c.reason,
    })),
    blockers: data.gate.blockers,
    receipt: data.receipt?.hash,
  };
}

export async function recordEvidence(payload) {
  if (!payload?.issueKey) return { error: "issueKey is required" };
  const state = await loadState(payload.issueKey);
  let next;
  try {
    next = addEvidence(state, payload, {
      recordedAt: new Date().toISOString(),
      recordedBy: "rovo",
    });
  } catch (err) {
    return { error: err.message };
  }
  await saveState(next);
  const data = await readiness(payload.issueKey);
  return { recorded: true, ready: data.gate.ready, blockers: data.gate.blockers };
}

export async function listBlockers(payload) {
  if (!payload?.issueKey) return { error: "issueKey is required" };
  const data = await readiness(payload.issueKey);
  if (data.gate.blockers.length === 0) {
    return { issueKey: data.issueKey, ready: true, blockers: [] };
  }
  return {
    issueKey: data.issueKey,
    ready: false,
    blockers: data.gate.blockers.map((b) => ({
      criterionId: b.criterionId,
      verdict: b.verdict,
      reason: b.reason,
    })),
  };
}

export async function waiveCriterion(payload) {
  if (!payload?.issueKey) return { error: "issueKey is required" };
  const state = await loadState(payload.issueKey);
  let next;
  try {
    next = applyWaiver(state, {
      criterionId: payload.criterionId,
      reason: payload.reason,
      waivedBy: "rovo",
      waivedAt: new Date().toISOString(),
    });
  } catch (err) {
    return { error: err.message };
  }
  await saveState(next);
  const data = await readiness(payload.issueKey);
  return { waived: payload.criterionId, ready: data.gate.ready };
}
