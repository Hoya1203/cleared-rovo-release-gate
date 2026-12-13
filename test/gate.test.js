import test from "node:test";
import assert from "node:assert/strict";

import {
  parseCriteria,
  emptyState,
  addEvidence,
  waiveCriterion,
  evaluate,
  VERDICT,
} from "../src/core/gate.js";
import { appendReceipt, verifyChain } from "../src/core/receipt.js";

const NOW = Date.parse("2026-12-13T12:00:00Z");
const DESC = `We need retries on the payment webhook.

## Acceptance criteria
- [ ] retries stop after 3 attempts
- [ ] a failed attempt is logged with the order id
- [x] existing happy path still passes

Some trailing note that is not a criterion.`;

function stateWithEvidence(list) {
  let state = emptyState("OPS-142", DESC);
  for (const e of list) {
    state = addEvidence(state, e, { recordedAt: "2026-12-12T00:00:00Z", recordedBy: "juho" });
  }
  return state;
}

test("parses checklist criteria from a description", () => {
  const criteria = parseCriteria(DESC);
  assert.equal(criteria.length, 3);
  assert.deepEqual(
    criteria.map((c) => c.id),
    ["C1", "C2", "C3"],
  );
  assert.equal(criteria[2].checkedInSource, true);
});

test("parses the section form when there is no checklist", () => {
  const criteria = parseCriteria("AC:\n- one\n- two\n");
  assert.equal(criteria.length, 2);
});

test("an issue with no criteria can never pass", () => {
  const gate = evaluate(emptyState("OPS-1", "just a description"), { now: NOW });
  assert.equal(gate.ready, false);
  assert.equal(gate.blockers.length, 1);
  assert.equal(gate.blockers[0].criterionId, null);
});

test("passing evidence for every criterion opens the gate", () => {
  const state = stateWithEvidence([
    { criterionId: "C1", kind: "test_run", outcome: "pass", reference: "https://ci/1" },
    { criterionId: "C2", kind: "pull_request", outcome: "pass", reference: "https://gh/pr/7" },
    { criterionId: "C3", kind: "test_run", outcome: "pass", reference: "https://ci/2" },
  ]);
  const gate = evaluate(state, { now: NOW });
  assert.equal(gate.ready, true);
  assert.equal(gate.counts.satisfied, 3);
});

test("one failing report contradicts the criterion and blocks the gate", () => {
  const state = stateWithEvidence([
    { criterionId: "C1", kind: "test_run", outcome: "pass", reference: "https://ci/1" },
    { criterionId: "C1", kind: "test_run", outcome: "fail", reference: "https://ci/9" },
    { criterionId: "C2", kind: "comment", outcome: "pass", reference: "https://jira/c/1" },
    { criterionId: "C3", kind: "manual", outcome: "pass", reference: "checked in staging" },
  ]);
  const gate = evaluate(state, { now: NOW });
  assert.equal(gate.ready, false);
  assert.equal(gate.criteria[0].verdict, VERDICT.CONTRADICTED);
  assert.deepEqual(gate.blockers.map((b) => b.criterionId), ["C1"]);
});

test("old passing evidence is stale, not satisfied", () => {
  let state = emptyState("OPS-2", "- [ ] deploy verified");
  state = addEvidence(
    state,
    { criterionId: "C1", kind: "test_run", outcome: "pass", reference: "https://ci/old" },
    { recordedAt: "2026-11-01T00:00:00Z", recordedBy: "juho" },
  );
  const gate = evaluate(state, { now: NOW, staleDays: 14 });
  assert.equal(gate.criteria[0].verdict, VERDICT.STALE);
  assert.equal(gate.ready, false);
});

test("unknown-outcome evidence does not satisfy anything", () => {
  let state = emptyState("OPS-3", "- [ ] verified");
  state = addEvidence(
    state,
    { criterionId: "C1", kind: "comment", outcome: "unknown", reference: "https://jira/c/9" },
    { recordedAt: "2026-12-12T00:00:00Z", recordedBy: "juho" },
  );
  const gate = evaluate(state, { now: NOW });
  assert.equal(gate.criteria[0].verdict, VERDICT.MISSING);
});

test("waiving needs a written reason and then unblocks the criterion", () => {
  const state = stateWithEvidence([
    { criterionId: "C1", kind: "test_run", outcome: "pass", reference: "https://ci/1" },
    { criterionId: "C2", kind: "test_run", outcome: "pass", reference: "https://ci/2" },
  ]);
  assert.throws(() => waiveCriterion(state, { criterionId: "C3", reason: "meh" }), /reason/);

  const waived = waiveCriterion(state, {
    criterionId: "C3",
    reason: "existing flow covered by regression suite T-88",
    waivedBy: "juho",
    waivedAt: "2026-12-12T00:00:00Z",
  });
  const gate = evaluate(waived, { now: NOW });
  assert.equal(gate.ready, true);
  assert.equal(gate.criteria[2].verdict, VERDICT.WAIVED);
});

test("invalid evidence input is rejected before it can pollute the ledger", () => {
  const state = emptyState("OPS-4", "- [ ] x");
  assert.throws(() => addEvidence(state, { criterionId: "C1", kind: "vibes", outcome: "pass", reference: "x" }), /kind/);
  assert.throws(() => addEvidence(state, { criterionId: "C9", kind: "manual", outcome: "pass", reference: "abc" }), /unknown criterion/);
});

test("receipt chain verifies, and editing one receipt is detected", () => {
  const gateReady = evaluate(
    stateWithEvidence([
      { criterionId: "C1", kind: "test_run", outcome: "pass", reference: "https://ci/1" },
      { criterionId: "C2", kind: "test_run", outcome: "pass", reference: "https://ci/2" },
      { criterionId: "C3", kind: "test_run", outcome: "pass", reference: "https://ci/3" },
    ]),
    { now: NOW },
  );
  const gateBlocked = evaluate(emptyState("OPS-142", DESC), { now: NOW });

  let receipts = appendReceipt([], gateBlocked, { issuedAt: "2026-12-12T00:00:00Z", issuedBy: "juho" });
  receipts = appendReceipt(receipts, gateReady, { issuedAt: "2026-12-13T00:00:00Z", issuedBy: "juho" });

  assert.equal(verifyChain(receipts).ok, true);

  const tampered = receipts.map((r, i) => (i === 0 ? { ...r, ready: true } : r));
  const result = verifyChain(tampered);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 1);
});

test("the same inputs always produce the same receipt hash", () => {
  const gate = evaluate(emptyState("OPS-142", DESC), { now: NOW });
  const a = appendReceipt([], gate, { issuedAt: "2026-12-13T00:00:00Z", issuedBy: "juho" });
  const b = appendReceipt([], gate, { issuedAt: "2026-12-13T00:00:00Z", issuedBy: "juho" });
  assert.equal(a[0].hash, b[0].hash);
});
