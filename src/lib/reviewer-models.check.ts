import assert from "node:assert/strict";
import { axes, gateChecks } from "./ssesba-data";
import {
  calculateModel,
  documentKinds,
  initialModel,
  modelKeySchema,
  modelPayloadSchema,
  modelReady,
  modelTemplates,
} from "./reviewer-models";
for (const template of modelTemplates) {
  assert.equal(modelKeySchema.parse(template.key), template.key, "Each displayed model is accepted for saving");
  for (const lang of ["ar", "en"] as const) {
    const p = initialModel(template.key, lang);
    assert.equal(documentKinds.length, 3);
    assert.equal(Object.keys(p.documents).length, 3);
    assert.ok(documentKinds.every((k) => p.documents[k].length >= 100));
    assert.equal(modelReady(p), false, "A template without actual evidence cannot be assessed");
  }
}
assert.equal(modelKeySchema.safeParse("unknown").success, false);
const p = initialModel("dates", "en");
p.company = "Test evidence-backed farm";
p.period = "2026";
p.currency = "EGP";
p.risk = "S1";
p.riskReason = "Verified standard contracts";
for (const c of gateChecks) {
  p.gates[c.id] = true;
  p.gateEvidence[c.id] = "Verified contract register";
}
for (const a of axes) {
  p.scores[a.id] = 80;
  p.axisEvidence[a.id] = "Verified supporting document";
}
p.figures = {
  totalAssets: 1000000,
  marketCap: null,
  totalRevenue: 500000,
  interestBearingDebt: 0,
  interestBearingDeposits: 0,
  nonCompliantRevenue: 10000,
  cashAndReceivables: 100000,
};
assert.equal(modelReady(p), true);
assert.equal(calculateModel(p).score, 80);
assert.equal(calculateModel(p).level?.id, "conditional");
for (const k of documentKinds) {
  assert.equal(
    modelReady({ ...p, documents: { ...p.documents, [k]: "" } }),
    false,
    `Missing ${k} blocks calculation`,
  );
}
assert.equal(modelReady({ ...p, gates: { ...p.gates, riba: null } }), false);
assert.equal(modelReady({ ...p, gateEvidence: { ...p.gateEvidence, riba: "" } }), false);
assert.equal(modelReady({ ...p, axisEvidence: { ...p.axisEvidence, contracts: "" } }), false);
assert.equal(calculateModel({ ...p, gates: { ...p.gates, riba: false } }).score, 0);
assert.equal(
  modelPayloadSchema.safeParse({ ...p, scores: { ...p.scores, contracts: 101 } }).success,
  false,
);
assert.equal(modelReady({ ...p, figures: { ...p.figures, totalRevenue: 0 } }), false);
console.log("Reviewer model document and calculation tests passed");

const { reviewStamp, decisionCitationSchema } = await import("./fiqh-resolutions");
const { documentText } = await import("./reviewer-models");
assert.equal(reviewStamp(false, "2026-12-30T20:32:00.000Z"), null, "Drafts never claim a review date");
assert.equal(reviewStamp(true, "2026-12-30T20:32:00.000Z"), "2026-12-30T20:32:00.000Z");
assert.throws(() => reviewStamp(true, "invalid"));
assert.equal(decisionCitationSchema.safeParse({ target: "riba", referenceId: "made-up", clause: "1", applicability: "Test" }).success, false);
p.citations = [{ target: "riba", referenceId: "iifa-10", clause: "أولًا", applicability: "Contract interest clause checked" }];
for (const kind of documentKinds) {
  const text = documentText(p, kind, "en", 1, "2026-12-30T20:32:00.000Z");
  assert.ok(text.includes("https://iifa-aifi.org/ar/1598.html"));
  assert.ok(text.includes("2026-12-30T20:32:00.000Z"));
  assert.ok(text.includes("Contract interest clause checked"));
}
assert.equal(modelPayloadSchema.parse({ ...p, citations: undefined }).citations.length, 0, "Older saved files remain readable without fabricated references");

const partial = { ...p, citations: [{ target: "riba" as const, referenceId: "iifa-10" as const, clause: "", applicability: "" }] };
assert.equal(modelPayloadSchema.safeParse(partial).success, true, "Incomplete citations must be saveable as drafts");
assert.equal(modelReady(partial), false, "Incomplete selected citations block evaluation");
assert.throws(() => calculateModel(partial), "Server calculation enforces citation completeness");
assert.equal(modelReady(p), true, "Completing the selected reference permits evaluation");
