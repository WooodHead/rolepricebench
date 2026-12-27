/**
 * RolePriceBench 四页签工作台：角色矩阵与毛利实验、RP01–RP10 与三年成本、5,000 行 CSV 审核、零脚本 HTML 展示表与 90 天简报。
 */
import { ROLE_PRESETS, CLEAN_ROLE_CSV, ISSUE_ROLE_CSV } from './presets.js';
import {
  evaluateRoleMatrix,
  auditRoleCsv,
  exportSafeCsv,
  renderPriceTableHtml,
  buildCostMatrix,
  runRoleChecks,
  escapeHtml,
} from './calculations.js';
import { fetchAccountState, startCheckout } from './login.js';
import { SITE } from './identity.js';

function initStudio() {
  const app = document.querySelector('#rp-studio');
  if (!app) return;
  const isZh = document.documentElement.lang.startsWith('zh');

  const state = {
    spec: structuredClone(ROLE_PRESETS[0].spec),
    attachDisclaimer: true,
    csvText: CLEAN_ROLE_CSV,
    csvAudit: null,
    account: { signedIn: false, pro: false, user: null, token: '' },
  };

  function maxAllowedRows() {
    return state.account.pro ? SITE.proMaxRows : SITE.freeMaxRows;
  }

  function renderMatrixTable() {
    app.querySelector('#st-m-thead').innerHTML = `<tr><th>${isZh ? '角色' : 'Role'}</th>${state.spec.qtyBreaks.map((q) => `<th class="rp-num">${q}+</th>`).join('')}</tr>`;
    app.querySelector('#st-m-tbody').innerHTML = state.spec.roles.map((r, ri) =>
      `<tr><td><strong>${escapeHtml(isZh ? r.labelZh : r.labelEn)}</strong></td>${r.prices.map((p, ci) =>
        `<td class="rp-num"><input class="rp-mini-in" data-ri="${ri}" data-ci="${ci}" type="number" step="0.5" value="${p}"></td>`,
      ).join('')}</tr>`,
    ).join('');

    app.querySelectorAll('.rp-mini-in').forEach((inp) => {
      inp.addEventListener('input', () => {
        const ri = Number(inp.dataset.ri);
        const ci = Number(inp.dataset.ci);
        state.spec.roles[ri].prices[ci] = Math.max(0, Number(inp.value) || 0);
        renderVerdictAndSide();
      });
    });
  }

  function renderVerdictAndSide() {
    const ev = evaluateRoleMatrix(state.spec);
    const badge = app.querySelector('#st-verdict');
    badge.textContent = ev.verdict;
    badge.className = `rp-pill ${ev.verdict === 'SAFE' ? 'rp-pill-ok' : 'rp-pill-no'}`;
    app.querySelector('#st-inv-role').textContent = String(ev.roleInversions);
    app.querySelector('#st-inv-tier').textContent = String(ev.tierInversions);
    app.querySelector('#st-map').textContent = String(ev.mapBreaches);
    app.querySelector('#st-min-m').textContent = `${ev.minMarginPct}%`;
    renderQaAndCost();
    renderCard();
  }

  function renderQaAndCost() {
    if (!state.csvAudit) state.csvAudit = auditRoleCsv(state.csvText, maxAllowedRows());
    const checks = runRoleChecks(state.spec, state.csvAudit, state.attachDisclaimer);
    const passed = checks.filter((c) => c.pass).length;
    app.querySelector('#st-qa-score').textContent = `${passed}/10 (${passed * 10}%)`;
    app.querySelector('#st-qa-list').innerHTML = checks.map((c) =>
      `<div class="rp-qa-row"><span class="rp-qa-id">${c.id}</span><span class="rp-qa-txt">${escapeHtml(isZh ? c.zh : c.en)}</span><span class="rp-pill ${c.pass ? 'rp-pill-ok' : 'rp-pill-warn'}">${c.pass ? (isZh ? '通过' : 'PASS') : (isZh ? '待修' : 'CHECK')}</span></div>`,
    ).join('');
    app.querySelector('#st-cost-tbody').innerHTML = buildCostMatrix().map((row, idx) =>
      `<tr class="${idx === 3 ? 'rp-cost-best' : ''}"><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.priceLabel)}</td>${row.totals.map((v) => `<td class="rp-num">$${v.toLocaleString('en-US')}</td>`).join('')}</tr>`,
    ).join('');
  }

  function renderCsv() {
    const res = auditRoleCsv(state.csvText, maxAllowedRows());
    state.csvAudit = res;
    app.querySelector('#csv-total').textContent = String(res.processedRows);
    app.querySelector('#csv-issues').textContent = String(res.issueCount);
    app.querySelector('#csv-formula').textContent = String(res.formulaCount);
    app.querySelector('#csv-clean').textContent = `${res.cleanPct}%`;

    app.querySelector('#csv-tbody').innerHTML = res.rows.slice(0, 30).map((r) => {
      const chips = r.flags.length
        ? r.flags.map((f) => `<span class="rp-flag">${escapeHtml(f)}</span>`).join(' ')
        : `<span class="rp-pill rp-pill-ok">${isZh ? '正常' : 'OK'}</span>`;
      return `<tr><td class="rp-num">${r.rowNum}</td><td><strong>${escapeHtml(r.sku || '—')}</strong></td><td>${escapeHtml(r.role || '—')}</td><td class="rp-num">${escapeHtml(r.qtyRaw || '—')}</td><td class="rp-num">${escapeHtml(r.priceRaw || '—')}</td><td>${chips}</td></tr>`;
    }).join('');
  }

  function renderCard() {
    const card = renderPriceTableHtml(state.spec, state.attachDisclaimer);
    const bytes = new TextEncoder().encode(card).length;
    app.querySelector('#card-bytes').textContent = `${bytes} B`;
    app.querySelector('#card-preview').innerHTML = card;
    app.querySelector('#card-code').value = card;
  }

  function renderAll() {
    renderMatrixTable();
    renderCsv();
    renderVerdictAndSide();
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function requirePro(btn, fn) {
    if (state.account.pro) { fn(); return; }
    startCheckout(btn);
  }

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      app.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      app.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t; });
      renderAll();
    });
  });

  app.querySelectorAll('[data-st-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = ROLE_PRESETS.find((x) => x.id === btn.dataset.stPreset);
      if (!p) return;
      state.spec = structuredClone(p.spec);
      app.querySelector('#in-msrp').value = String(p.spec.msrp);
      app.querySelector('#in-cogs').value = String(p.spec.unitCogs);
      app.querySelector('#in-map').value = String(p.spec.mapFloor);
      app.querySelector('#in-card-title').value = p.spec.title;
      app.querySelectorAll('[data-st-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAll();
    });
  });

  [['#in-msrp', 'msrp'], ['#in-cogs', 'unitCogs'], ['#in-map', 'mapFloor']].forEach(([sel, key]) => {
    app.querySelector(sel).addEventListener('input', (e) => {
      state.spec[key] = Math.max(0, Number(e.target.value) || 0);
      renderVerdictAndSide();
    });
  });

  app.querySelector('#in-disclaimer').addEventListener('change', (e) => {
    state.attachDisclaimer = e.target.checked;
    renderVerdictAndSide();
  });
  app.querySelector('#in-card-title').addEventListener('input', (e) => {
    state.spec.title = e.target.value || 'Tiered Price Schedule';
    renderCard();
  });

  const csvBox = app.querySelector('#csv-input');
  csvBox.value = state.csvText;
  csvBox.addEventListener('input', () => {
    state.csvText = csvBox.value;
    renderCsv();
    renderQaAndCost();
  });
  app.querySelector('#btn-load-clean').addEventListener('click', () => {
    state.csvText = CLEAN_ROLE_CSV; csvBox.value = CLEAN_ROLE_CSV; renderCsv(); renderQaAndCost();
  });
  app.querySelector('#btn-load-issue').addEventListener('click', () => {
    state.csvText = ISSUE_ROLE_CSV; csvBox.value = ISSUE_ROLE_CSV; renderCsv(); renderQaAndCost();
  });
  app.querySelector('#csv-file').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    state.csvText = text; csvBox.value = text.slice(0, 60000); renderCsv(); renderQaAndCost();
  });

  app.querySelector('#btn-export-safe').addEventListener('click', (e) => {
    requirePro(e.currentTarget, () => downloadFile('roleprice-audited-safe.csv', exportSafeCsv(state.csvAudit), 'text/csv;charset=utf-8'));
  });
  app.querySelector('#btn-copy-card').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    requirePro(btn, async () => {
      await navigator.clipboard.writeText(app.querySelector('#card-code').value);
      btn.textContent = isZh ? '已复制' : 'Copied';
      setTimeout(() => { btn.textContent = isZh ? '复制价表 HTML' : 'Copy Table HTML'; }, 1500);
    });
  });
  app.querySelector('#btn-dl-json').addEventListener('click', (e) => {
    requirePro(e.currentTarget, () => {
      const ev = evaluateRoleMatrix(state.spec);
      downloadFile('roleprice-spec.json', JSON.stringify({ sku: state.spec.sku, title: state.spec.title, qtyBreaks: state.spec.qtyBreaks, roles: state.spec.roles, minMarginPct: ev.minMarginPct }, null, 2), 'application/json');
    });
  });
  app.querySelector('#btn-create-share').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    requirePro(btn, async () => {
      const ev = evaluateRoleMatrix(state.spec);
      const res = await fetch('/api/shares', {
        method: 'POST',
        headers: { Authorization: `Bearer ${state.account.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: state.spec.title, teamLabel: 'Pricing Ops', payload: { sku: state.spec.sku, minMarginPct: ev.minMarginPct, roleInversions: ev.roleInversions, tierInversions: ev.tierInversions, mapBreaches: ev.mapBreaches } }),
      });
      const data = await res.json().catch(() => null);
      const out = app.querySelector('#share-result');
      if (res.ok && data?.shareUrl) { out.textContent = data.shareUrl; out.hidden = false; }
      else { out.textContent = isZh ? '生成失败，请稍后重试。' : 'Could not create share link. Please try again.'; out.hidden = false; }
    });
  });

  renderAll();
  fetchAccountState().then((acc) => {
    state.account = acc;
    const chip = app.querySelector('#st-tier-chip');
    if (acc.pro) {
      chip.textContent = isZh ? '专业版 · 5,000 行' : 'Pro · 5,000 rows';
      chip.className = 'rp-pill rp-pill-ok';
    }
    renderAll();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initStudio);
else initStudio();
