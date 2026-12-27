import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateRoleMatrix,
  auditRoleCsv,
  exportSafeCsv,
  renderPriceTableHtml,
  buildCostMatrix,
  runRoleChecks,
} from '../src/calculations.js';
import { ROLE_PRESETS, CLEAN_ROLE_CSV, ISSUE_ROLE_CSV } from '../src/presets.js';

test('evaluateRoleMatrix passes clean hardware preset with zero inversions', () => {
  const ev = evaluateRoleMatrix(ROLE_PRESETS[0].spec);
  assert.equal(ev.roleInversions, 0);
  assert.equal(ev.tierInversions, 0);
  assert.equal(ev.belowCogsCount, 0);
  assert.equal(ev.belowFloorCount, 0);
  assert.equal(ev.mapBreaches, 0);
  assert.equal(ev.verdict, 'SAFE');
  assert.equal(ev.activePrice, 29);
  assert.equal(ev.orderTotal, 725);
});

test('evaluateRoleMatrix flags role inversion, tier inversion, MAP breach, and below COGS', () => {
  const bad = structuredClone(ROLE_PRESETS[0].spec);
  bad.roles[0].prices[1] = 52; // tier inversion
  bad.roles[1].prices[0] = 35; // MAP breach
  bad.roles[2].prices[0] = 40; // role inversion vs VIP
  bad.roles[3].prices[3] = 15; // below COGS
  const ev = evaluateRoleMatrix(bad);
  assert.ok(ev.tierInversions >= 1);
  assert.ok(ev.mapBreaches >= 1);
  assert.ok(ev.roleInversions >= 1);
  assert.ok(ev.belowCogsCount >= 1);
});

test('auditRoleCsv catches duplicate, inverted tier/role, MAP, below COGS, missing, and formula risks', () => {
  const res = auditRoleCsv(ISSUE_ROLE_CSV, 5000);
  const flags = new Set(res.rows.flatMap((r) => r.flags));
  assert.ok(flags.has('TIER_INVERSION'));
  assert.ok(flags.has('ROLE_INVERSION'));
  assert.ok(flags.has('BELOW_MAP_FLOOR'));
  assert.ok(flags.has('DUPLICATE_ROLE_TIER'));
  assert.ok(flags.has('BELOW_COGS'));
  assert.ok(flags.has('MISSING_FIELD'));
  assert.ok(flags.has('FORMULA_RISK'));
  assert.equal(res.formulaCount, 1);
});

test('exportSafeCsv escapes formula triggers with single quote and UTF-8 BOM', () => {
  const audit = auditRoleCsv(ISSUE_ROLE_CSV, 5000);
  const safe = exportSafeCsv(audit);
  assert.ok(safe.startsWith('\uFEFFsku,role,min_qty'));
  assert.ok(safe.includes("'=CMD('bad')"));
});

test('renderPriceTableHtml stays under 2048 bytes, omits unitCogs, has zero script tags', () => {
  const html = renderPriceTableHtml(ROLE_PRESETS[0].spec, true);
  const bytes = new TextEncoder().encode(html).length;
  assert.ok(bytes < 2048, `Expected < 2048 bytes, got ${bytes}`);
  assert.equal(/<script/i.test(html), false);
  assert.equal(html.includes('18.00'), false);
  assert.ok(html.includes('Reference schedule only'));
});

test('runRoleChecks passes 10/10 on clean preset + clean CSV', () => {
  const cleanAudit = auditRoleCsv(CLEAN_ROLE_CSV, 5000);
  assert.equal(cleanAudit.issueCount, 0);
  const checks = runRoleChecks(ROLE_PRESETS[0].spec, cleanAudit, true);
  assert.equal(checks.length, 10);
  assert.equal(checks.every((c) => c.pass), true);
});

test('buildCostMatrix returns 4x4 three-year totals saving up to $2,951', () => {
  const m = buildCostMatrix();
  assert.equal(m.length, 4);
  assert.deepEqual(m[0].totals, [297, 891, 1485, 2970]);
  assert.deepEqual(m[3].totals, [19, 19, 19, 19]);
});
