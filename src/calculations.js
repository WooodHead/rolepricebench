/**
 * RolePriceBench 纯浏览器核心计算引擎：4 角色 × 4 数量阶梯矩阵核验、价格倒挂与毛利底线拦截、
 * RP01–RP10 十项检查、4×4 插件三年成本对比、5,000 行价表 CSV 审核与不足 2 KB 零脚本展示表。
 */
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const ROLE_ORDER = ['retail', 'vip', 'wholesale', 'distributor'];

export function round2(v) {
  return Math.round((Number(v) || 0) * 100) / 100;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hasFormulaRisk(value) {
  return FORMULA_PREFIX_RE.test(String(value ?? ''));
}

export function neutralizeFormulaCell(value) {
  const s = String(value ?? '');
  return hasFormulaRisk(s) ? `'${s}` : s;
}

export function evaluateRoleMatrix(spec = {}) {
  const msrp = Math.max(0, Number(spec.msrp) || 0);
  const unitCogs = Math.max(0, Number(spec.unitCogs) || 0);
  const mapFloor = Math.max(0, Number(spec.mapFloor) || 0);
  const qtyBreaks = (spec.qtyBreaks || [1, 10, 25, 100]).map((q) => Math.max(1, Math.floor(Number(q) || 1)));
  const roles = (spec.roles || []).map((r) => ({
    ...r,
    prices: (r.prices || [0, 0, 0, 0]).map((p) => round2(Math.max(0, Number(p) || 0))),
  }));

  let roleInversions = 0;
  let tierInversions = 0;
  let belowCogsCount = 0;
  let belowFloorCount = 0;
  let mapBreaches = 0;
  let minMarginPct = Infinity;

  const matrix = roles.map((role, ri) => {
    const isPublicRole = role.id === 'retail' || role.id === 'vip';
    const cells = role.prices.map((price, ci) => {
      const netProfit = round2(price - unitCogs);
      const marginPct = price > 0 ? round2((netProfit / price) * 100) : 0;
      minMarginPct = Math.min(minMarginPct, marginPct);
      const flags = [];
      if (price < unitCogs) { flags.push('BELOW_COGS'); belowCogsCount += 1; }
      else if (marginPct < 15) { flags.push('BELOW_FLOOR_15'); belowFloorCount += 1; }
      if (isPublicRole && mapFloor > 0 && price < mapFloor) { flags.push('MAP_BREACH'); mapBreaches += 1; }
      if (ci > 0 && price > role.prices[ci - 1]) { flags.push('TIER_INVERSION'); tierInversions += 1; }
      if (ri > 0 && price > roles[ri - 1].prices[ci]) { flags.push('ROLE_INVERSION'); roleInversions += 1; }
      return { price, netProfit, marginPct, flags };
    });
    return { ...role, cells };
  });

  if (!Number.isFinite(minMarginPct)) minMarginPct = 0;

  const testRoleId = spec.testRoleId || (roles[0]?.id ?? 'retail');
  const testQty = Math.max(1, Math.floor(Number(spec.testQty) || 1));
  let tierIndex = 0;
  for (let i = 0; i < qtyBreaks.length; i += 1) {
    if (testQty >= qtyBreaks[i]) tierIndex = i;
  }
  const activeRoleIdx = Math.max(0, matrix.findIndex((r) => r.id === testRoleId));
  const activeRow = matrix[activeRoleIdx] || matrix[0];
  const activeCell = activeRow?.cells[tierIndex] || { price: 0, netProfit: 0, marginPct: 0, flags: [] };

  let verdict = 'SAFE';
  if (activeCell.flags.includes('BELOW_COGS') || activeCell.flags.includes('BELOW_FLOOR_15')) verdict = 'BELOW FLOOR';
  else if (activeCell.flags.includes('ROLE_INVERSION') || activeCell.flags.includes('TIER_INVERSION')) verdict = 'INVERSION';
  else if (activeCell.flags.includes('MAP_BREACH')) verdict = 'MAP BREACH';

  return {
    msrp,
    unitCogs,
    mapFloor,
    qtyBreaks,
    matrix,
    roleInversions,
    tierInversions,
    belowCogsCount,
    belowFloorCount,
    mapBreaches,
    minMarginPct,
    activeRoleId: activeRow?.id || 'retail',
    activeRoleIdx,
    tierIndex,
    testQty,
    activePrice: activeCell.price,
    activeNetProfit: activeCell.netProfit,
    activeMarginPct: activeCell.marginPct,
    orderTotal: round2(activeCell.price * testQty),
    orderProfit: round2(activeCell.netProfit * testQty),
    verdict,
    activeFlags: activeCell.flags,
  };
}

export function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const text = String(csvText ?? '').replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function findCol(headers, candidates) {
  const norm = headers.map((h) => String(h).toLowerCase().trim().replace(/[^a-z0-9]+/g, '_'));
  for (const c of candidates) {
    const idx = norm.indexOf(c);
    if (idx >= 0) return idx;
  }
  return -1;
}

export function auditRoleCsv(csvText, maxRows = 5000) {
  const matrix = parseCsv(csvText);
  if (matrix.length < 2) {
    return { rows: [], totalRows: 0, processedRows: 0, truncated: false, issueCount: 0, formulaCount: 0, cleanPct: 100 };
  }
  const headers = matrix[0];
  const iSku = findCol(headers, ['sku', 'item', 'product_id']);
  const iRole = findCol(headers, ['role', 'customer_group', 'tier_role']);
  const iQty = findCol(headers, ['min_qty', 'qty', 'quantity']);
  const iPrice = findCol(headers, ['unit_price', 'price', 'tier_price']);
  const iCogs = findCol(headers, ['unit_cogs', 'cogs', 'cost']);
  const iMap = findCol(headers, ['map_floor', 'map', 'min_advertised']);

  const allData = matrix.slice(1);
  const truncated = allData.length > maxRows;
  const slice = allData.slice(0, maxRows);

  const seenKey = new Set();
  const bySkuRole = new Map();
  const bySkuQtyRole = new Map();
  let formulaCount = 0;
  const parsed = [];

  for (let i = 0; i < slice.length; i += 1) {
    const cols = slice[i];
    const sku = iSku >= 0 ? cols[iSku] ?? '' : '';
    const role = iRole >= 0 ? (cols[iRole] ?? '').toLowerCase() : '';
    const qtyRaw = iQty >= 0 ? cols[iQty] ?? '' : '';
    const priceRaw = iPrice >= 0 ? cols[iPrice] ?? '' : '';
    const cogsRaw = iCogs >= 0 ? cols[iCogs] ?? '' : '';
    const mapRaw = iMap >= 0 ? cols[iMap] ?? '' : '0';

    const qty = Number(qtyRaw);
    const price = Number(priceRaw);
    const cogs = Number(cogsRaw);
    const map = Number(mapRaw);
    const flags = [];

    if ([sku, role].some((c) => hasFormulaRisk(c))
      || [qtyRaw, priceRaw, cogsRaw, mapRaw].some((c) => hasFormulaRisk(c) && !/^-\d+(\.\d+)?$/.test(String(c)))) {
      flags.push('FORMULA_RISK');
      formulaCount += 1;
    }
    if (!sku || !role || qtyRaw === '' || priceRaw === '' || cogsRaw === '') {
      flags.push('MISSING_FIELD');
    }
    const key = `${sku}||${role}||${qtyRaw}`.toLowerCase();
    if (sku && role && qtyRaw !== '') {
      if (seenKey.has(key)) flags.push('DUPLICATE_ROLE_TIER');
      else seenKey.add(key);
    }
    if (priceRaw !== '' && cogsRaw !== '' && Number.isFinite(price) && Number.isFinite(cogs) && price < cogs) {
      flags.push('BELOW_COGS');
    }
    if ((role === 'retail' || role === 'vip') && Number.isFinite(price) && Number.isFinite(map) && map > 0 && price < map) {
      flags.push('BELOW_MAP_FLOOR');
    }

    const rowObj = { rowNum: i + 1, sku, role, qtyRaw, priceRaw, cogsRaw, mapRaw, qty, price, cogs, map, flags };
    parsed.push(rowObj);

    if (sku && role && Number.isFinite(qty) && Number.isFinite(price)) {
      const srKey = `${sku}||${role}`.toLowerCase();
      if (!bySkuRole.has(srKey)) bySkuRole.set(srKey, []);
      bySkuRole.get(srKey).push(rowObj);

      const rank = ROLE_ORDER.indexOf(role);
      if (rank >= 0) {
        const sqKey = `${sku}||${qty}`.toLowerCase();
        if (!bySkuQtyRole.has(sqKey)) bySkuQtyRole.set(sqKey, []);
        bySkuQtyRole.get(sqKey).push({ rank, rowObj });
      }
    }
  }

  for (const list of bySkuRole.values()) {
    list.sort((a, b) => a.qty - b.qty);
    for (let i = 1; i < list.length; i += 1) {
      if (list[i].qty > list[i - 1].qty && list[i].price > list[i - 1].price) {
        if (!list[i].flags.includes('TIER_INVERSION')) list[i].flags.push('TIER_INVERSION');
      }
    }
  }
  for (const list of bySkuQtyRole.values()) {
    list.sort((a, b) => a.rank - b.rank);
    for (let i = 1; i < list.length; i += 1) {
      if (list[i].rank > list[i - 1].rank && list[i].rowObj.price > list[i - 1].rowObj.price) {
        if (!list[i].rowObj.flags.includes('ROLE_INVERSION')) list[i].rowObj.flags.push('ROLE_INVERSION');
      }
    }
  }

  const issueCount = parsed.filter((r) => r.flags.length > 0).length;
  const cleanPct = parsed.length ? Math.round(((parsed.length - issueCount) / parsed.length) * 100) : 100;
  return { rows: parsed, totalRows: allData.length, processedRows: parsed.length, truncated, issueCount, formulaCount, cleanPct };
}

function csvEscape(value) {
  const safe = neutralizeFormulaCell(value);
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function exportSafeCsv(auditResult) {
  const header = 'sku,role,min_qty,unit_price,unit_cogs,map_floor,audit_flags';
  const lines = (auditResult.rows || []).map((r) =>
    [r.sku, r.role, r.qtyRaw, r.priceRaw, r.cogsRaw, r.mapRaw, (r.flags || []).join('|')].map(csvEscape).join(','),
  );
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`;
}

export function renderPriceTableHtml(spec = {}, attachDisclaimer = true) {
  const ev = evaluateRoleMatrix(spec);
  const head = ev.qtyBreaks.map((q) => `<th class="n">${q}+</th>`).join('');
  const body = ev.matrix.map((r) =>
    `<tr><td>${escapeHtml(r.labelEn || r.id)}</td>${r.cells.map((c) => `<td class="n">$${c.price.toFixed(2)}</td>`).join('')}</tr>`,
  ).join('');
  const note = attachDisclaimer ? '<p>Reference schedule only. Subject to account tier approval.</p>' : '';
  return `<section class="rpc"><style>.rpc{font:12px/1.4 sans-serif;color:#172554;border:1px solid #d5dce6;border-radius:6px;padding:10px;max-width:460px}.rpc b{display:block;margin-bottom:6px}.rpc table{width:100%;border-collapse:collapse}.rpc th,.rpc td{padding:4px 6px;border-bottom:1px solid #e6ebf2;text-align:left}.rpc .n{text-align:right;font-family:monospace;font-weight:700}.rpc p{margin:6px 0 0;font-size:11px;color:#475569}</style><b>${escapeHtml(spec.title || 'Tiered Price Schedule')} (${escapeHtml(spec.sku || '')})</b><table><thead><tr><th>Tier</th>${head}</tr></thead><tbody>${body}</tbody></table>${note}</section>`;
}

export function buildCostMatrix() {
  return [
    { name: 'Wholesale Pricing', priceLabel: '$99/yr', totals: [297, 891, 1485, 2970] },
    { name: 'Role Based Pricing', priceLabel: '$79/yr', totals: [237, 711, 1185, 2370] },
    { name: 'Tiered Pricing Table', priceLabel: '$79/yr', totals: [237, 711, 1185, 2370] },
    { name: 'RolePriceBench Pro', priceLabel: '$19 once', totals: [19, 19, 19, 19] },
  ];
}

export function runRoleChecks(spec = {}, csvAudit = null, attachDisclaimer = true) {
  const ev = evaluateRoleMatrix(spec);
  const ascendingBreaks = ev.qtyBreaks.every((v, i) => i === 0 || v > ev.qtyBreaks[i - 1]);
  const card = renderPriceTableHtml(spec, attachDisclaimer);
  const cardBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(card).length : card.length;
  const csvClean = !csvAudit || (csvAudit.issueCount === 0 && csvAudit.formulaCount === 0);

  return [
    { id: 'RP01', pass: ev.msrp > ev.unitCogs && ev.unitCogs > 0, en: 'Positive MSRP above landed COGS', zh: '建议零售价与到岸成本均为正数且零售价高于成本' },
    { id: 'RP02', pass: ev.roleInversions === 0, en: 'Zero role inversions (Retail ≥ VIP ≥ Wholesale ≥ Distributor)', zh: '无角色价格倒挂（零售 ≥ 会员 ≥ 批发 ≥ 总代）' },
    { id: 'RP03', pass: ev.tierInversions === 0, en: 'Zero quantity-break inversions as order size rises', zh: '数量阶梯单调递减，无量大更贵倒挂' },
    { id: 'RP04', pass: ev.belowCogsCount === 0, en: 'Every role-tier cell remains above landed COGS', zh: '全部角色与数量格均高于到岸成本' },
    { id: 'RP05', pass: ev.belowFloorCount === 0 && ev.belowCogsCount === 0, en: `All cells clear 15% margin floor (min ${ev.minMarginPct}%)`, zh: `全部价格格守住 15% 底线毛利（最低 ${ev.minMarginPct}%）` },
    { id: 'RP06', pass: ev.mapBreaches === 0, en: 'Retail & VIP prices respect MAP floor', zh: '零售与会员公开档位均未跌破最低限价' },
    { id: 'RP07', pass: ascendingBreaks, en: 'Quantity break thresholds strictly ascending', zh: '起订数量阶梯阈值严格递增' },
    { id: 'RP08', pass: cardBytes < 2048 && !/<script/i.test(card), en: `Zero-JS HTML table stays under 2 KB (${cardBytes} B)`, zh: `零脚本 HTML 阶梯价表低于 2 KB（当前 ${cardBytes} B）` },
    { id: 'RP09', pass: csvClean, en: 'Zero duplicate tiers, blanks, or formula triggers in CSV', zh: 'CSV 审核表无重复档位、缺项或公式符号风险' },
    { id: 'RP10', pass: Boolean(attachDisclaimer), en: 'Planning disclaimer attached to exported table', zh: '导出价表已附加参考估算提示' },
  ];
}
