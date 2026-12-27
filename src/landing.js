/**
 * RolePriceBench 首页交互：预设切换、角色胶囊切换、订购数量实时匹配与 4×4 阶梯价表倒挂高亮。
 */
import { ROLE_PRESETS } from './presets.js';
import { evaluateRoleMatrix, escapeHtml } from './calculations.js';

function initLanding() {
  const root = document.querySelector('#rp-hero-sim');
  if (!root) return;
  const isZh = document.documentElement.lang.startsWith('zh');
  let spec = structuredClone(ROLE_PRESETS[0].spec);

  function render() {
    const ev = evaluateRoleMatrix(spec);
    const badge = root.querySelector('#h-verdict');
    badge.textContent = ev.verdict;
    badge.className = `rp-pill ${ev.verdict === 'SAFE' ? 'rp-pill-ok' : 'rp-pill-no'}`;

    root.querySelector('#h-price').textContent = `$${ev.activePrice.toFixed(2)}`;
    root.querySelector('#h-margin').textContent = `${ev.activeMarginPct}%`;
    root.querySelector('#h-total').textContent = `$${ev.orderTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    root.querySelector('#h-profit').textContent = `$${ev.orderProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    root.querySelector('#h-thead').innerHTML = `<tr><th>${isZh ? '客户角色' : 'Role'}</th>${ev.qtyBreaks.map((q) => `<th class="rp-num">${q}+</th>`).join('')}</tr>`;
    root.querySelector('#h-tbody').innerHTML = ev.matrix.map((row, ri) => {
      const cells = row.cells.map((c, ci) => {
        const isActive = ri === ev.activeRoleIdx && ci === ev.tierIndex;
        const hasErr = c.flags.length > 0;
        const cls = isActive ? 'rp-cell-active' : (hasErr ? 'rp-cell-err' : '');
        return `<td class="rp-num ${cls}">$${c.price.toFixed(2)}<span class="rp-sub-m">${c.marginPct}%</span></td>`;
      }).join('');
      return `<tr><td><strong>${escapeHtml(isZh ? row.labelZh : row.labelEn)}</strong></td>${cells}</tr>`;
    }).join('');

    root.querySelectorAll('[data-role]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.role === ev.activeRoleId);
    });
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = ROLE_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!found) return;
      spec = structuredClone(found.spec);
      root.querySelector('#h-qty').value = String(spec.testQty);
      document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  root.querySelectorAll('[data-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      spec.testRoleId = btn.dataset.role;
      render();
    });
  });

  root.querySelector('#h-qty').addEventListener('input', (e) => {
    spec.testQty = Math.max(1, Number(e.target.value) || 1);
    render();
  });

  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLanding);
else initLanding();
