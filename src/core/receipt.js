/**
 * Receipt chain for gate decisions.
 *
 * Every time a gate result is produced we append a receipt: sha256 over the canonical
 * gate result plus the previous receipt hash. A later reviewer (or the panel) can call
 * verifyChain() and see whether any earlier decision was edited, because editing one
 * receipt changes every hash after it.
 */
import { createHash } from "node:crypto";
import { canonical } from "./gate.js";

export function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function chainHash(prevHash, payload) {
  return sha256Hex(`${prevHash}\n${canonical(payload)}`);
}

export function appendReceipt(receipts, gateResult, { issuedAt, issuedBy } = {}) {
  const prevHash = receipts.length ? receipts[receipts.length - 1].hash : "GENESIS";
  const body = {
    seq: receipts.length + 1,
    issueKey: gateResult.issueKey,
    ready: gateResult.ready,
    blockers: gateResult.blockers.map((b) => [b.criterionId, b.verdict]),
    criteria: gateResult.criteria.map((c) => [c.id, c.verdict, c.evidence]),
    issuedAt: issuedAt ?? new Date(0).toISOString(),
    issuedBy: issuedBy ?? "unknown",
  };
  const receipt = { ...body, prevHash, hash: chainHash(prevHash, body) };
  return [...receipts, receipt];
}

/** Returns { ok, brokenAt } — brokenAt is the seq of the first receipt whose hash does not match. */
export function verifyChain(receipts) {
  let prevHash = "GENESIS";
  for (const r of receipts) {
    const { hash, prevHash: claimedPrev, ...body } = r;
    if (claimedPrev !== prevHash) return { ok: false, brokenAt: r.seq, why: "prevHash mismatch" };
    if (chainHash(claimedPrev, body) !== hash) return { ok: false, brokenAt: r.seq, why: "hash mismatch" };
    prevHash = hash;
  }
  return { ok: true, brokenAt: null };
}
