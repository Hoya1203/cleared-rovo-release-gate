/**
 * Cleared — the evidence gate.
 *
 * Pure, dependency-free engine: given the acceptance criteria of a Jira issue and the
 * evidence recorded against them, decide whether the issue may ship. Deterministic on
 * purpose: the same inputs always produce the same verdict and the same receipt hash,
 * so a gate result can be re-checked by anyone later.
 */

export const EVIDENCE_KINDS = ["comment", "pull_request", "test_run", "page", "manual"];
export const OUTCOMES = ["pass", "fail", "unknown"];

/** Verdicts a single criterion can reach. */
export const VERDICT = {
  SATISFIED: "satisfied",
  CONTRADICTED: "contradicted",
  STALE: "stale",
  MISSING: "missing",
  WAIVED: "waived",
};

const CHECKBOX = /^\s*[-*]\s*\[( |x|X)\]\s+(.+?)\s*$/;
const HEADING = /^\s{0,3}(#{1,6})\s*(.*)$/;

/**
 * Read acceptance criteria from an issue description.
 * Two shapes are supported:
 *   1. checklists: "- [ ] retries stop after 3 attempts" (preferred)
 *   2. "AC:" / "Acceptance criteria" heading followed by bullets
 * Anything else yields no criteria — the gate then refuses to pass, which is intended.
 */
export function parseCriteria(description) {
  const text = String(description ?? "").replace(/\r\n/g, "\n");
  if (!text.trim()) return [];

  const criteria = [];
  const lines = text.split("\n");

  // 1) checklists anywhere in the text
  for (const line of lines) {
    const m = line.match(CHECKBOX);
    if (m) criteria.push({ text: m[2].trim(), checkedInSource: m[1].toLowerCase() === "x" });
  }
  if (criteria.length > 0) return criteria.map((c, i) => ({ ...c, id: `C${i + 1}`, required: true }));

  // 2) section form
  const AC_TITLE = /^(acceptance criteria|ac|done when|definition of done)\b/i;
  let inSection = false;
  let level = 0;
  for (const line of lines) {
    const h = line.match(HEADING);
    if (h) {
      inSection = AC_TITLE.test(h[2].trim());
      level = h[1].length;
      continue;
    }
    // Plain label form: "AC:" or "Acceptance criteria:"
    const label = line.match(/^\s*([A-Za-z ]{2,40})\s*:?\s*$/);
    if (label && AC_TITLE.test(label[1].trim())) {
      inSection = true;
      level = 0;
      continue;
    }
    if (!inSection) continue;
    const bullet = line.match(/^\s*[-*]\s+(.+?)\s*$/);
    if (bullet) criteria.push({ text: bullet[1].trim(), checkedInSource: false });
    else if (line.trim() === "") continue;
    else if (!/^\s/.test(line)) inSection = false;
  }
  return criteria.map((c, i) => ({ ...c, id: `C${i + 1}`, required: true }));
}

export function emptyState(issueKey, description) {
  return {
    issueKey,
    criteria: parseCriteria(description),
    evidence: [],
    waivers: [],
    receipts: [],
  };
}

export function validateEvidenceInput(input) {
  const errors = [];
  if (!input || typeof input !== "object") return ["evidence must be an object"];
  if (!input.criterionId) errors.push("criterionId is required");
  if (!EVIDENCE_KINDS.includes(input.kind)) errors.push(`kind must be one of ${EVIDENCE_KINDS.join(", ")}`);
  if (!OUTCOMES.includes(input.outcome)) errors.push(`outcome must be one of ${OUTCOMES.join(", ")}`);
  if (!input.reference || String(input.reference).trim().length < 3) errors.push("reference is required");
  return errors;
}

/**
 * Add evidence. Returns a new state; the input state is not mutated.
 * `recordedAt` is an ISO timestamp supplied by the caller so tests stay deterministic.
 */
export function addEvidence(state, input, { recordedAt, recordedBy } = {}) {
  const errors = validateEvidenceInput(input);
  if (errors.length) throw new Error(`invalid evidence: ${errors.join("; ")}`);
  const criterion = state.criteria.find((c) => c.id === input.criterionId);
  if (!criterion) throw new Error(`unknown criterion ${input.criterionId}`);

  const evidence = {
    id: `E${state.evidence.length + 1}`,
    criterionId: input.criterionId,
    kind: input.kind,
    outcome: input.outcome,
    reference: String(input.reference).trim(),
    note: input.note ? String(input.note).trim() : "",
    recordedAt: recordedAt ?? new Date(0).toISOString(),
    recordedBy: recordedBy ?? "unknown",
  };
  return { ...state, evidence: [...state.evidence, evidence] };
}

export function waiveCriterion(state, { criterionId, reason, waivedBy, waivedAt } = {}) {
  if (!criterionId) throw new Error("criterionId is required");
  if (!reason || String(reason).trim().length < 8) throw new Error("a written reason (8+ characters) is required to waive");
  const criterion = state.criteria.find((c) => c.id === criterionId);
  if (!criterion) throw new Error(`unknown criterion ${criterionId}`);
  if (state.waivers.some((w) => w.criterionId === criterionId)) {
    throw new Error(`criterion ${criterionId} is already waived`);
  }
  const waiver = {
    criterionId,
    reason: String(reason).trim(),
    waivedBy: waivedBy ?? "unknown",
    waivedAt: waivedAt ?? new Date(0).toISOString(),
  };
  return { ...state, waivers: [...state.waivers, waiver] };
}

const DAY_MS = 24 * 60 * 60 * 1000;

function verdictFor(criterion, evidence, waiver, { now, staleDays }) {
  if (waiver) return { verdict: VERDICT.WAIVED, reason: waiver.reason };
  const mine = evidence.filter((e) => e.criterionId === criterion.id);
  if (mine.length === 0) return { verdict: VERDICT.MISSING, reason: "no evidence recorded" };

  const failures = mine.filter((e) => e.outcome === "fail");
  if (failures.length > 0) {
    const latest = failures[failures.length - 1];
    return { verdict: VERDICT.CONTRADICTED, reason: `evidence ${latest.id} (${latest.kind}) reports a failure` };
  }

  const passes = mine.filter((e) => e.outcome === "pass");
  if (passes.length === 0) return { verdict: VERDICT.MISSING, reason: "evidence recorded but none confirms the criterion" };

  const cutoff = now - staleDays * DAY_MS;
  const fresh = passes.filter((e) => Date.parse(e.recordedAt) >= cutoff);
  if (fresh.length === 0) {
    const latest = passes[passes.length - 1];
    return { verdict: VERDICT.STALE, reason: `newest passing evidence (${latest.id}) is older than ${staleDays} days` };
  }
  return { verdict: VERDICT.SATISFIED, reason: `confirmed by ${fresh[fresh.length - 1].id}` };
}

/**
 * Evaluate the whole issue.
 * ready = every required criterion is satisfied or waived, and at least one criterion exists.
 */
export function evaluate(state, { now = Date.now(), staleDays = 14 } = {}) {
  const criteria = state.criteria.map((c) => {
    const waiver = state.waivers.find((w) => w.criterionId === c.id);
    const { verdict, reason } = verdictFor(c, state.evidence, waiver, { now, staleDays });
    return {
      id: c.id,
      text: c.text,
      required: c.required,
      verdict,
      reason,
      evidence: state.evidence.filter((e) => e.criterionId === c.id).map((e) => e.id),
    };
  });

  const blockers = [];
  if (criteria.length === 0) {
    blockers.push({
      criterionId: null,
      verdict: VERDICT.MISSING,
      reason: "the issue declares no acceptance criteria (use a - [ ] checklist)",
    });
  }
  for (const c of criteria) {
    if (!c.required) continue;
    if (c.verdict === VERDICT.SATISFIED || c.verdict === VERDICT.WAIVED) continue;
    blockers.push({ criterionId: c.id, verdict: c.verdict, reason: c.reason });
  }

  const counts = criteria.reduce((acc, c) => {
    acc[c.verdict] = (acc[c.verdict] ?? 0) + 1;
    return acc;
  }, {});

  return {
    issueKey: state.issueKey,
    ready: blockers.length === 0,
    criteria,
    blockers,
    counts,
    evaluatedAt: new Date(now).toISOString(),
    staleDays,
  };
}

/** Stable JSON so the receipt hash does not depend on key order. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}
