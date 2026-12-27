/**
 * RolePriceBench 页面渲染模板：账本命令栏 + 整宽 4×4 角色阶梯价表矩阵首页、四页签工作台、定价页、双语指南页与 90 天脱敏简报页。
 * 配色：午夜普鲁士蓝墨（#172554）+ 抛光琥珀金赭（#B45309）+ 清爽冰白底（#F8FAFC）。
 */
import { SITE } from '../src/identity.js';
import { ROLE_PRESETS } from '../src/presets.js';
import { escapeHtml, buildCostMatrix } from '../src/calculations.js';

const CSS = `
:root{
  --bg:#F8FAFC;
  --surface:#FFFFFF;
  --tint:#EFF3F8;
  --tint-warm:#FBF3E8;
  --ink:#172554;
  --ink-2:#475569;
  --ink-3:#64748B;
  --accent:#B45309;
  --accent-dark:#92400E;
  --accent-soft:#FEF3E2;
  --line:#DCE3EC;
  --ok:#166534;
  --ok-soft:#E3F3EA;
  --err:#991B1B;
  --err-soft:#FDECEC;
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
*{box-sizing:border-box}
html{overflow-x:clip}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
.rp-wrap{max-width:1140px;margin:0 auto;padding:0 20px}
.rp-nav{background:var(--surface);border-bottom:1px solid var(--line)}
.rp-nav-in{max-width:1140px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rp-brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:800;font-size:17px;letter-spacing:-.02em}
.rp-brand:hover{text-decoration:none}
.rp-brand img{width:30px;height:30px;border-radius:6px;display:block}
.rp-links{display:flex;align-items:center;gap:18px;font-size:14px;font-weight:600}
.rp-links a{color:var(--ink-2)}
.rp-links a:hover{color:var(--ink);text-decoration:none}
.rp-nav-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%}
.rp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 15px;border-radius:6px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;border:1px solid var(--line);background:var(--surface);color:var(--ink);text-decoration:none;white-space:nowrap}
.rp-btn:hover{background:var(--tint);text-decoration:none}
.rp-btn-primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.rp-btn-primary:hover{background:var(--accent-dark);border-color:var(--accent-dark)}
.rp-btn-ink{background:var(--ink);color:#fff;border-color:var(--ink)}
.rp-btn-ink:hover{background:#0F172A;border-color:#0F172A}
.rp-btn-sm{min-height:32px;padding:0 11px;font-size:13px}
.rp-pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:var(--tint);color:var(--ink-2)}
.rp-pill-ok{background:var(--ok-soft);color:var(--ok)}
.rp-pill-no{background:var(--err-soft);color:var(--err)}
.rp-pill-warn{background:var(--accent-soft);color:var(--accent)}
.rp-cmd-bar{padding:34px 0 22px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap}
.rp-cmd-copy{max-width:680px;min-width:0}
.rp-eyebrow{display:inline-block;padding:4px 11px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:12px;font-weight:700;margin-bottom:12px}
.rp-cmd-bar h1{margin:0 0 10px;font-size:clamp(28px,3.8vw,40px);line-height:1.12;letter-spacing:-.03em;font-weight:800;color:var(--ink)}
.rp-lead{margin:0 0 14px;color:var(--ink-2);font-size:15.5px;line-height:1.58}
.rp-presets{display:flex;flex-wrap:wrap;gap:8px}
.rp-chip{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.rp-chip.is-active{background:var(--ink);border-color:var(--ink);color:#fff}
.rp-cmd-ctas{display:flex;gap:10px;flex-wrap:wrap}
.rp-sheet{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px;min-width:0;max-width:100%}
.rp-sheet-flush{border:none;box-shadow:0 1px 3px rgba(23,37,84,.08)}
.rp-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.rp-sheet-title{font-weight:800;font-size:15.5px;color:var(--ink)}
.rp-ctrl-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:12px 14px;background:var(--tint);border-radius:8px;margin-bottom:14px}
.rp-role-pills{display:flex;gap:6px;flex-wrap:wrap}
.rp-qty-box{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--ink-2)}
.rp-qty-box input{width:78px;min-height:34px;padding:4px 8px;border:1px solid var(--line);border-radius:6px;font-family:var(--mono);font-size:14px;background:#fff;color:var(--ink)}
.rp-kpi-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.rp-kpi{background:var(--tint);border-radius:8px;padding:11px 12px}
.rp-kpi-lbl{font-size:11.5px;font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:.03em}
.rp-kpi-val{font-family:var(--mono);font-size:20px;font-weight:800;color:var(--ink);margin-top:2px;overflow-wrap:anywhere}
.rp-kpi-val-accent{color:var(--accent)}
.rp-table-wrap{width:100%;max-width:100%;overflow-x:auto}
table.rp-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
table.rp-tbl th,table.rp-tbl td{padding:10px 9px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}
table.rp-tbl th{font-size:11.5px;text-transform:uppercase;letter-spacing:.03em;color:var(--ink-3);background:var(--tint);font-weight:700}
.rp-num{font-family:var(--mono);text-align:right;white-space:nowrap}
.rp-sub-m{display:block;font-size:11px;font-weight:600;color:var(--ink-3)}
.rp-cell-active{background:var(--tint-warm);color:var(--accent-dark);font-weight:800}
.rp-cell-err{background:var(--err-soft);color:var(--err);font-weight:800}
.rp-cost-best{background:var(--accent-soft)}
.rp-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}
.rp-field label{display:block;font-size:12px;font-weight:700;color:var(--ink-2);margin-bottom:4px}
.rp-field input,.rp-textarea{width:100%;min-height:38px;padding:7px 10px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink);font:inherit;font-size:14px}
.rp-mini-in{width:76px;min-height:32px;padding:4px 7px;border:1px solid var(--line);border-radius:5px;font-family:var(--mono);font-size:13px;text-align:right;background:#fff;color:var(--ink)}
.rp-textarea{min-height:130px;font-family:var(--mono);font-size:12.5px;line-height:1.5}
.rp-sec{padding:36px 0}
.rp-sec h2{margin:0 0 8px;font-size:24px;letter-spacing:-.02em;font-weight:800}
.rp-sec-sub{margin:0 0 20px;color:var(--ink-2)}
.rp-cards-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.rp-card{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px;min-width:0}
.rp-card h3{margin:0 0 8px;font-size:16px;font-weight:800}
.rp-card p{margin:0;color:var(--ink-2);font-size:14px}
.rp-savings-strip{background:var(--ink);color:#fff;border-radius:10px;padding:22px 24px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
.rp-savings-strip strong{font-size:20px}
.rp-savings-strip p{margin:4px 0 0;color:#CBD5E1;font-size:14px}
.rp-guides-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.rp-guide-item{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:16px;min-width:0}
.rp-guide-item h3{margin:0 0 6px;font-size:15.5px}
.rp-guide-item p{margin:0;color:var(--ink-2);font-size:13.5px}
.rp-studio-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:26px 0 14px}
.rp-studio-head h1{margin:0;font-size:26px;letter-spacing:-.02em}
.rp-tabs{display:flex;gap:8px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:20px}
.rp-tab{min-height:38px;padding:0 14px;border-radius:6px;border:none;background:var(--tint);color:var(--ink-2);font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.rp-tab.is-active{background:var(--ink);color:#fff}
.rp-panel-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,0.75fr);gap:18px}
.rp-qa-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:7px;background:var(--tint);margin-bottom:8px}
.rp-qa-id{font-family:var(--mono);font-weight:800;font-size:12.5px;color:var(--accent);min-width:44px}
.rp-qa-txt{flex:1;font-size:14px}
.rp-flag{display:inline-block;padding:2px 7px;border-radius:4px;background:var(--err-soft);color:var(--err);font-family:var(--mono);font-size:11px;font-weight:700;margin:1px 2px 1px 0}
.rp-preview-tint{background:var(--tint);border-radius:8px;padding:16px;margin:14px 0;overflow-x:auto}
.rp-pay-strip{background:var(--accent-soft);border-radius:8px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;font-size:13.5px}
.rp-price-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:860px;margin:24px auto}
.rp-price-num{font-size:38px;font-weight:800;font-family:var(--mono);margin:8px 0}
.rp-article{max-width:780px;margin:0 auto;padding:34px 20px 44px}
.rp-article h1{font-size:30px;line-height:1.22;margin:0 0 12px;letter-spacing:-.02em}
.rp-article h2{font-size:21px;margin:28px 0 10px}
.rp-article p,.rp-article li{color:var(--ink-2);line-height:1.72}
.rp-article table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13.5px;display:block;overflow-x:auto}
.rp-article th,.rp-article td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.rp-article th{background:var(--tint);font-weight:700;color:var(--ink)}
.rp-article details{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:12px 14px;margin-bottom:10px}
.rp-article summary{cursor:pointer;font-weight:700;color:var(--ink)}
.rp-article details p{margin:8px 0 0}
.rp-foot{margin-top:40px;padding:22px 0;border-top:1px solid var(--line);font-size:13px;color:var(--ink-3)}
.rp-foot-in{max-width:1140px;margin:0 auto;padding:0 20px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
@media(max-width:880px){
  .rp-panel-grid,.rp-cards-3,.rp-guides-list,.rp-price-grid{grid-template-columns:minmax(0,1fr)}
  .rp-kpi-4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .rp-form-grid{grid-template-columns:minmax(0,1fr)}
  .rp-links{display:none}
}
@media(max-width:420px){
  .rp-nav-in{padding:10px 12px}
  .rp-wrap{padding:0 14px}
  .rp-sheet{padding:14px}
  .rp-btn{padding:0 11px;font-size:13px}
  .rp-brand{font-size:15.5px}
  .rp-tab{padding:6px 10px;font-size:13px}
}
`;

function layout({ lang, title, desc, path, body, script = '', jsonLd = '' }) {
  const isZh = lang === 'zh';
  const altLang = isZh ? 'en' : 'zh';
  const altPath = isZh ? (path.replace(/^\/zh/, '') || '/') : (path === '/' ? '/zh' : `/zh${path}`);
  const base = isZh ? '/zh' : '';
  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${SITE.origin}${path}">
<link rel="alternate" hreflang="${lang}" href="${SITE.origin}${path}">
<link rel="alternate" hreflang="${altLang}" href="${SITE.origin}${altPath}">
<link rel="icon" type="image/png" href="/assets/favicon-64.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<style>${CSS}</style>
${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
<header class="rp-nav">
  <div class="rp-nav-in">
    <a class="rp-brand" href="${base || '/'}"><img src="/assets/favicon-64.png" alt="RolePriceBench"><span>RolePriceBench</span></a>
    <nav class="rp-links">
      <a href="${base}/app">${isZh ? '工作台' : 'Workbench'}</a>
      <a href="${base}/guides">${isZh ? '指南' : 'Guides'}</a>
      <a href="${base}/pricing">${isZh ? '定价 ($19)' : 'Pricing ($19)'}</a>
    </nav>
    <div class="rp-nav-actions">
      <a class="rp-btn rp-btn-sm" href="${altPath}">${isZh ? 'EN' : '中文'}</a>
      <button class="rp-btn rp-btn-sm" id="top-login" type="button" data-auth-login>${isZh ? '登录' : 'Sign in'}</button>
      <a class="rp-btn rp-btn-sm rp-btn-ink" href="${base}/app">${isZh ? '打开工具' : 'Open App'}</a>
    </div>
  </div>
</header>
<main>${body}</main>
<footer class="rp-foot">
  <div class="rp-foot-in">
    <span>${isZh ? '仅作价格簿规划与表格格式检查参考，不构成法律、反垄断或正式财务审计意见。' : 'Price-book planning & format audit only — not legal, antitrust, or formal accounting advice.'}</span>
    <span><a href="${base}/privacy">${isZh ? '隐私政策' : 'Privacy'}</a> · <a href="${base}/terms">${isZh ? '服务条款' : 'Terms'}</a> · <a href="mailto:${SITE.email}">${SITE.email}</a></span>
  </div>
</footer>
<script type="module" src="/src/login.js"></script>
${script}
</body>
</html>`;
}

export function renderLanding(lang, guides) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const presetBtns = ROLE_PRESETS.map((p, i) =>
    `<button type="button" class="rp-chip${i === 0 ? ' is-active' : ''}" data-preset="${p.id}">${isZh ? p.labelZh : p.labelEn}</button>`,
  ).join('');
  const guideCards = guides.map((g) => `
    <a class="rp-guide-item" href="${base}/guides/${g.slug}">
      <h3>${escapeHtml(isZh ? g.titleZh : g.titleEn)}</h3>
      <p>${escapeHtml(isZh ? g.descZh : g.descEn)}</p>
    </a>`).join('');

  const body = `
<div class="rp-wrap">
  <section class="rp-cmd-bar">
    <div class="rp-cmd-copy">
      <span class="rp-eyebrow">${isZh ? '纯浏览器本地核算 · 无年费续订 · $19 一次买断' : 'Browser RAM only · Zero renewals · $19 once'}</span>
      <h1>${isZh ? '上线多角色阶梯价表前，先查清价格倒挂' : 'Audit role-based & tiered price books before launch'}</h1>
      <p class="rp-lead">${isZh
        ? '面向零售兼批发商家与建站代理团队。即时扫描零售、会员、批发、总代四角色与四档起订量之间的倒挂、跌破最低限价与负毛利隐患，审查 5,000 行价目 CSV 并导出不足 2 KB 的零脚本阶梯价表。'
        : 'Built for hybrid DTC and B2B stores. Catch role inversions, quantity-break errors, MAP breaches, and margin leaks across 5,000 price-book CSV rows—then export <2 KB zero-JS tiered HTML tables.'}</p>
      <div class="rp-presets">${presetBtns}</div>
    </div>
    <div class="rp-cmd-ctas">
      <a class="rp-btn rp-btn-primary" href="${base}/app">${isZh ? '打开免费工作台 →' : 'Open Free Workbench →'}</a>
      <a class="rp-btn" href="${base}/pricing">${isZh ? '定价 ($19 买断)' : 'Pricing ($19 once)'}</a>
    </div>
  </section>

  <section class="rp-sheet" id="rp-hero-sim">
    <div class="rp-sheet-head">
      <span class="rp-sheet-title">${isZh ? '4 角色 × 4 数量阶梯实时价格矩阵与倒挂扫描' : 'Live 4-Role × 4-Quantity-Break Matrix & Inversion Scanner'}</span>
      <span class="rp-pill rp-pill-ok" id="h-verdict">SAFE</span>
    </div>
    <div class="rp-ctrl-bar">
      <div class="rp-role-pills">
        <button type="button" class="rp-chip" data-role="retail">${isZh ? '零售客' : 'Retail'}</button>
        <button type="button" class="rp-chip" data-role="vip">${isZh ? '会员价' : 'VIP'}</button>
        <button type="button" class="rp-chip is-active" data-role="wholesale">${isZh ? '批发商' : 'Wholesale'}</button>
        <button type="button" class="rp-chip" data-role="distributor">${isZh ? '总代商' : 'Distributor'}</button>
      </div>
      <div class="rp-qty-box">
        <label for="h-qty">${isZh ? '测试数量' : 'Test Qty'}</label>
        <input id="h-qty" type="number" min="1" max="500" value="25">
      </div>
    </div>
    <div class="rp-kpi-4">
      <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '生效单价' : 'Unit Price'}</div><div class="rp-kpi-val" id="h-price">$0</div></div>
      <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '单件毛利率' : 'Margin %'}</div><div class="rp-kpi-val rp-kpi-val-accent" id="h-margin">0%</div></div>
      <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '订单总额' : 'Order Total'}</div><div class="rp-kpi-val" id="h-total">$0</div></div>
      <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '订单毛利' : 'Order Profit'}</div><div class="rp-kpi-val" id="h-profit">$0</div></div>
    </div>
    <div class="rp-table-wrap">
      <table class="rp-tbl">
        <thead id="h-thead"></thead>
        <tbody id="h-tbody"></tbody>
      </table>
    </div>
  </section>

  <section class="rp-sec">
    <h2>${isZh ? '让批发价、会员价与数量折扣不再互相打架' : 'Stop conflicting customer roles from eroding margins'}</h2>
    <p class="rp-sec-sub">${isZh ? '全部核验都在您的浏览器本地内存完成，绝不上传底价与采购成本。' : 'Every inversion and margin check runs strictly inside your browser memory—zero cost-sheet uploads.'}</p>
    <div class="rp-cards-3">
      <div class="rp-card">
        <h3>${isZh ? 'RP01–RP10 十项价表检查' : 'RP01–RP10 Price-Book Checks'}</h3>
        <p>${isZh ? '逐格拦截角色价格倒挂、数量阶梯倒挂、跌破成本、15% 底线毛利不足与公开档最低限价破位。' : 'Verify zero role or tier inversions, COGS floor protection, 15% margin guardrails, and retail/VIP MAP compliance.'}</p>
      </div>
      <div class="rp-card">
        <h3>${isZh ? '5,000 行价目 CSV 批量防错' : '5,000-Row CSV Auditor'}</h3>
        <p>${isZh ? '自动标出重复角色档位、跌破限价、阶梯倒挂与公式风险，导出带编码头的单引号安全表格。' : 'Audit up to 5,000 role-tier price rows locally and export formula-safe UTF-8 BOM CSVs.'}</p>
      </div>
      <div class="rp-card">
        <h3>${isZh ? '不足 2 KB 零脚本阶梯价表' : '<2 KB Zero-JS Price Table'}</h3>
        <p>${isZh ? '生成不含内部成本的精简静态 HTML 价表，直嵌商品页与批发说明页，首屏加载极快。' : 'Embed crisp static HTML tiered pricing schedules on product pages with zero external JS and no leaked COGS.'}</p>
      </div>
    </div>
  </section>

  <section class="rp-sec">
    <div class="rp-savings-strip">
      <div>
        <strong>${isZh ? '10 家门店三年最高省 $2,951' : 'Save up to $2,951 over 3 years across 10 stores'}</strong>
        <p>${isZh ? '同类年付插件每年 $79–$99/店；RolePriceBench 专业版仅 $19 一次买断（使用 WELCOME25 实付 $14.25）。' : 'Recurring role-pricing plugins cost $79–$99/yr per store. RolePriceBench Pro is $19 once ($14.25 w/ WELCOME25).'}</p>
      </div>
      <a class="rp-btn rp-btn-primary" href="${base}/pricing">${isZh ? '查看价格对比' : 'Compare 3-Year Cost'}</a>
    </div>
  </section>

  <section class="rp-sec">
    <h2>${isZh ? '角色分级定价与价表风控指南' : 'Role-Based & Tiered Pricing Guides'}</h2>
    <p class="rp-sec-sub">${isZh ? '覆盖倒挂排查、最低限价保护、超轻展示表与三年费用比较。' : 'Engineering references covering inversion audits, MAP compliance, static HTML tables, and plugin cost math.'}</p>
    <div class="rp-guides-list">${guideCards}</div>
  </section>
</div>`;

  return layout({
    lang,
    title: isZh ? 'RolePriceBench — 多角色阶梯价表倒挂检查与 5,000 行审核工具' : 'RolePriceBench — Role-Based & Tiered Price-Book Auditor',
    desc: isZh
      ? '在浏览器本地核查零售、会员、批发、总代四角色与数量阶梯价格倒挂、最低限价与 5,000 行 CSV，导出不足 2 KB 零脚本价表，$19 一次买断。'
      : 'Catch role inversions, quantity-break errors, and MAP breaches across 5,000 price-book CSV rows locally. Export <2 KB HTML tables. $19 once.',
    path: base || '/',
    body,
    script: '<script type="module" src="/src/landing.js"></script>',
  });
}

export function renderApp(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const presetBtns = ROLE_PRESETS.map((p, i) =>
    `<button type="button" class="rp-chip${i === 0 ? ' is-active' : ''}" data-st-preset="${p.id}">${isZh ? p.labelZh : p.labelEn}</button>`,
  ).join('');

  const body = `
<div class="rp-wrap" id="rp-studio">
  <div class="rp-studio-head">
    <h1>${isZh ? '多角色阶梯价表核验工作台' : 'Role & Tiered Price-Book Workbench'}</h1>
    <div class="rp-nav-actions">
      <span class="rp-pill rp-pill-warn" id="st-tier-chip">${isZh ? '免费预览 · 20 行上限' : 'Free · 20-row cap'}</span>
      <button class="rp-btn rp-btn-sm" type="button" data-auth-login>${isZh ? '登录' : 'Sign in'}</button>
    </div>
  </div>
  <div class="rp-tabs">
    <button type="button" class="rp-tab is-active" data-tab="matrix">${isZh ? '1. 角色矩阵与毛利' : '1. Matrix & Margin'}</button>
    <button type="button" class="rp-tab" data-tab="qa">${isZh ? '2. RP01–RP10 与成本' : '2. RP01–RP10 & Cost'}</button>
    <button type="button" class="rp-tab" data-tab="csv">${isZh ? '3. CSV 批量审核' : '3. CSV Audit'}</button>
    <button type="button" class="rp-tab" data-tab="card">${isZh ? '4. 阶梯价表与分享' : '4. Table HTML & Share'}</button>
  </div>

  <div data-panel="matrix">
    <div class="rp-presets" style="margin-bottom:14px">${presetBtns}</div>
    <div class="rp-panel-grid">
      <div class="rp-sheet">
        <div class="rp-sheet-head"><span class="rp-sheet-title">${isZh ? '基准参数与可编辑 4×4 价格矩阵' : 'Baseline Costs & Editable 4×4 Matrix'}</span></div>
        <div class="rp-form-grid">
          <div class="rp-field"><label for="in-msrp">MSRP ($)</label><input id="in-msrp" type="number" step="0.5" value="48"></div>
          <div class="rp-field"><label for="in-cogs">${isZh ? '到岸成本 ($)' : 'Unit COGS ($)'}</label><input id="in-cogs" type="number" step="0.5" value="18"></div>
          <div class="rp-field"><label for="in-map">${isZh ? '公开最低限价 ($)' : 'MAP Floor ($)'}</label><input id="in-map" type="number" step="0.5" value="38"></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;margin:4px 0 14px;cursor:pointer">
          <input id="in-disclaimer" type="checkbox" checked>
          <span>${isZh ? '导出展示表附加参考估算提示' : 'Attach planning reference notice'}</span>
        </label>
        <div class="rp-table-wrap">
          <table class="rp-tbl">
            <thead id="st-m-thead"></thead>
            <tbody id="st-m-tbody"></tbody>
          </table>
        </div>
      </div>
      <div class="rp-sheet">
        <div class="rp-sheet-head">
          <span class="rp-sheet-title">${isZh ? '实时倒挂与底线检测' : 'Live Conflict Summary'}</span>
          <span class="rp-pill rp-pill-ok" id="st-verdict">SAFE</span>
        </div>
        <div class="rp-kpi-4" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '角色倒挂' : 'Role Inv.'}</div><div class="rp-kpi-val" id="st-inv-role">0</div></div>
          <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '阶梯倒挂' : 'Tier Inv.'}</div><div class="rp-kpi-val" id="st-inv-tier">0</div></div>
          <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '限价破位' : 'MAP Breaches'}</div><div class="rp-kpi-val" id="st-map">0</div></div>
          <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '全表最低毛利' : 'Min Margin'}</div><div class="rp-kpi-val rp-kpi-val-accent" id="st-min-m">0%</div></div>
        </div>
      </div>
    </div>
  </div>

  <div data-panel="qa" hidden>
    <div class="rp-sheet" style="margin-bottom:18px">
      <div class="rp-sheet-head">
        <span class="rp-sheet-title">${isZh ? 'RP01–RP10 角色价表十项检查' : 'RP01–RP10 Price-Book Checks'}</span>
        <span class="rp-pill rp-pill-ok" id="st-qa-score">0/10</span>
      </div>
      <div id="st-qa-list"></div>
    </div>
    <div class="rp-sheet">
      <div class="rp-sheet-head"><span class="rp-sheet-title">${isZh ? '4×4 多门店三年插件费用对比矩阵' : '4×4 Three-Year Plugin Cost Matrix'}</span></div>
      <div class="rp-table-wrap">
        <table class="rp-tbl">
          <thead><tr><th>${isZh ? '方案' : 'Product'}</th><th>${isZh ? '标价' : 'Rate'}</th><th class="rp-num">1 Store</th><th class="rp-num">3 Stores</th><th class="rp-num">5 Stores</th><th class="rp-num">10 Stores</th></tr></thead>
          <tbody id="st-cost-tbody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="csv" hidden>
    <div class="rp-sheet">
      <div class="rp-sheet-head">
        <span class="rp-sheet-title">${isZh ? '角色价目表 CSV 审核（最高 5,000 行）' : 'Role Price-Book CSV Audit (up to 5,000 rows)'}</span>
        <button class="rp-btn rp-btn-sm rp-btn-primary" id="btn-export-safe" type="button">${isZh ? '导出安全 CSV' : 'Export Safe CSV'}</button>
      </div>
      <div class="rp-nav-actions" style="margin-bottom:10px">
        <label class="rp-btn rp-btn-sm" style="cursor:pointer">${isZh ? '上传本地 CSV' : 'Upload Local CSV'}<input id="csv-file" type="file" accept=".csv,text/csv" hidden></label>
        <button class="rp-btn rp-btn-sm" id="btn-load-clean" type="button">${isZh ? '加载干净示例' : 'Load Clean Sample'}</button>
        <button class="rp-btn rp-btn-sm" id="btn-load-issue" type="button">${isZh ? '加载问题示例' : 'Load Issue Demo'}</button>
      </div>
      <textarea class="rp-textarea" id="csv-input" aria-label="Role price CSV input"></textarea>
      <div class="rp-kpi-4" style="margin-top:14px">
        <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '已审行数' : 'Rows'}</div><div class="rp-kpi-val" id="csv-total">0</div></div>
        <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '异常行数' : 'Issues'}</div><div class="rp-kpi-val" id="csv-issues">0</div></div>
        <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '公式风险' : 'Formula'}</div><div class="rp-kpi-val" id="csv-formula">0</div></div>
        <div class="rp-kpi"><div class="rp-kpi-lbl">${isZh ? '干净占比' : 'Clean %'}</div><div class="rp-kpi-val" id="csv-clean">100%</div></div>
      </div>
      <div class="rp-table-wrap">
        <table class="rp-tbl">
          <thead><tr><th class="rp-num">#</th><th>SKU</th><th>${isZh ? '角色' : 'Role'}</th><th class="rp-num">${isZh ? '起订量' : 'Min Qty'}</th><th class="rp-num">${isZh ? '单价' : 'Price'}</th><th>${isZh ? '标签' : 'Flags'}</th></tr></thead>
          <tbody id="csv-tbody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="card" hidden>
    <div class="rp-sheet rp-sheet-flush">
      <div class="rp-sheet-head">
        <span class="rp-sheet-title">${isZh ? '零脚本 HTML 阶梯价表（不含内部成本）' : 'Zero-JS Tiered Price Table HTML (No COGS)'}</span>
        <span class="rp-pill rp-pill-warn" id="card-bytes">0 B</span>
      </div>
      <div class="rp-pay-strip">
        <span>${isZh ? '预览已开放。$19 一次买断（使用 WELCOME25 实付 $14.25）解锁复制 HTML、5,000 行导出与 90 天简报。' : 'Preview unlocked. Pay $19 once ($14.25 w/ WELCOME25) for HTML copy, 5,000-row exports & 90-day shares.'}</span>
        <button class="rp-btn rp-btn-sm rp-btn-primary" type="button" data-checkout-pro>${isZh ? '购买专业版 ($19)' : 'Buy Pro ($19)'}</button>
      </div>
      <div class="rp-field" style="max-width:420px"><label for="in-card-title">${isZh ? '价表标题' : 'Table Title'}</label><input id="in-card-title" type="text" value="Stainless Anchor Bolt Box"></div>
      <div class="rp-preview-tint" id="card-preview"></div>
      <textarea class="rp-textarea" id="card-code" readonly aria-label="Zero-JS HTML snippet"></textarea>
      <div class="rp-nav-actions" style="margin-top:12px">
        <button class="rp-btn rp-btn-ink" id="btn-copy-card" type="button">${isZh ? '复制价表 HTML' : 'Copy Table HTML'}</button>
        <button class="rp-btn" id="btn-dl-json" type="button">${isZh ? '下载 JSON 规格' : 'Download JSON'}</button>
        <button class="rp-btn" id="btn-create-share" type="button">${isZh ? '生成 90 天简报链接' : 'Create 90-Day Share'}</button>
      </div>
      <p id="share-result" hidden style="margin:12px 0 0;font-family:var(--mono);font-size:13px;word-break:break-all"></p>
    </div>
  </div>
</div>`;

  return layout({
    lang,
    title: isZh ? 'RolePriceBench 工作台 — 角色阶梯价表核验与 5,000 行审核' : 'RolePriceBench Workbench — Price-Book Matrix & 5,000-Row CSV Audit',
    desc: isZh ? '纯浏览器四页签多角色阶梯价表工作台，支持倒挂检测、RP01–RP10 检查、5,000 行审核与零脚本 HTML 展示表。' : 'Browser-local four-tab role-based price-book workbench with RP01–RP10 checks, CSV auditing, and <2 KB HTML tables.',
    path: `${base}/app`,
    body,
    script: '<script type="module" src="/src/studio.js"></script>',
  });
}

export function renderPricing(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const rows = buildCostMatrix().map((row, idx) =>
    `<tr class="${idx === 3 ? 'rp-cost-best' : ''}"><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.priceLabel)}</td>${row.totals.map((v) => `<td class="rp-num">$${v.toLocaleString('en-US')}</td>`).join('')}</tr>`,
  ).join('');
  const body = `
<div class="rp-wrap">
  <div style="text-align:center;padding:34px 0 10px">
    <span class="rp-eyebrow">${isZh ? '拒绝按店按年续费 · 14 天无理由退款' : 'Zero annual renewals · 14-day refund'}</span>
    <h1 style="margin:0 0 10px;font-size:34px;letter-spacing:-.02em">${isZh ? '一次买断 $19，永久守住全角色定价底线' : 'One-time $19 license for every price book'}</h1>
    <p class="rp-lead">${isZh ? '结账使用优惠码 WELCOME25 立减 25%，实付 $14.25。' : 'Apply promo code WELCOME25 at checkout to pay $14.25 once.'}</p>
  </div>
  <div class="rp-price-grid">
    <div class="rp-card">
      <h3>${isZh ? '免费预览版' : 'Free Preview'}</h3>
      <div class="rp-price-num">$0</div>
      <ul>
        <li>${isZh ? '三套五金、沙龙与咖啡批量预设互动矩阵' : 'All 3 hardware, salon & coffee presets'}</li>
        <li>${isZh ? 'RP01–RP10 十项倒挂与限价核查' : 'RP01–RP10 live conflict checks'}</li>
        <li>${isZh ? '前 20 行本地 CSV 审核与价表预览' : '20-row local CSV audit & table preview'}</li>
      </ul>
      <a class="rp-btn" href="${base}/app">${isZh ? '立即免费体验' : 'Launch Free Workbench'}</a>
    </div>
    <div class="rp-card" style="border-color:var(--accent)">
      <h3>RolePriceBench Pro</h3>
      <div class="rp-price-num">$19 <span style="font-size:15px;font-weight:600;color:var(--ink-3)">${isZh ? '一次买断' : 'once'}</span></div>
      <ul>
        <li>${isZh ? '最多 5,000 行价目 CSV 批量防错审核' : 'Up to 5,000-row price-book CSV auditing'}</li>
        <li>${isZh ? '导出防公式安全 UTF-8 BOM 表格' : 'Formula-safe UTF-8 BOM CSV export'}</li>
        <li>${isZh ? '复制零脚本 HTML 价表、JSON 与 90 天简报' : 'Copy <2 KB HTML table, JSON & 90-day shares'}</li>
      </ul>
      <div class="rp-nav-actions">
        <button class="rp-btn rp-btn-primary" id="btn-upgrade-pro" type="button" data-checkout-pro>${isZh ? '立即买断 ($19)' : 'Buy Pro ($19 once)'}</button>
        <button class="rp-btn" type="button" data-auth-login>${isZh ? 'Google 登录' : 'Google sign-in'}</button>
      </div>
    </div>
  </div>
  <div class="rp-sheet" style="max-width:860px;margin:10px auto 30px">
    <div class="rp-sheet-head"><span class="rp-sheet-title">${isZh ? '与主流年付插件三年费用对比' : '3-Year Cost vs Annual WooCommerce Plugins'}</span></div>
    <div class="rp-table-wrap">
      <table class="rp-tbl">
        <thead><tr><th>${isZh ? '产品' : 'Product'}</th><th>${isZh ? '计费' : 'Rate'}</th><th class="rp-num">1 Store</th><th class="rp-num">3 Stores</th><th class="rp-num">5 Stores</th><th class="rp-num">10 Stores</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</div>`;
  return layout({
    lang,
    title: isZh ? 'RolePriceBench 定价 — $19 一次买断（WELCOME25 实付 $14.25）' : 'RolePriceBench Pricing — $19 One-Time ($14.25 w/ WELCOME25)',
    desc: isZh ? '一次买断 $19 解锁 5,000 行角色价表 CSV 审核、安全导出与零脚本 HTML 阶梯价表。' : 'One-time $19 unlock for 5,000-row role-pricing CSV auditing, safe exports, and <2 KB HTML tables.',
    path: `${base}/pricing`,
    body,
  });
}

export function renderGuidesIndex(lang, guides) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const items = guides.map((g) => `
    <a class="rp-guide-item" href="${base}/guides/${g.slug}">
      <h3>${escapeHtml(isZh ? g.titleZh : g.titleEn)}</h3>
      <p>${escapeHtml(isZh ? g.descZh : g.descEn)}</p>
    </a>`).join('');
  return layout({
    lang,
    title: isZh ? 'RolePriceBench 指南 — 角色分级定价与价表核验手册' : 'RolePriceBench Guides — Role-Based Pricing & MAP Audits',
    desc: isZh ? '5 篇双语深度指南，涵盖倒挂排查、最低限价保护、超轻展示表与三年费用比较。' : 'Five in-depth bilingual guides covering inversion audits, MAP compliance, static HTML tables, and plugin costs.',
    path: `${base}/guides`,
    body: `<div class="rp-wrap"><section class="rp-sec"><h1 style="margin:0 0 8px">${isZh ? '角色分级定价实操指南' : 'Role-Based Pricing Engineering Guides'}</h1><p class="rp-sec-sub">${isZh ? '每篇均含实测对比表格、引用来源与双语常见问答。' : 'Every guide ships with structured tables, citations, and bilingual FAQ answers.'}</p><div class="rp-guides-list">${items}</div></section></div>`,
  });
}

export function renderGuide(lang, guide) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const title = isZh ? guide.titleZh : guide.titleEn;
  const desc = isZh ? guide.descZh : guide.descEn;
  const htmlBody = isZh ? guide.htmlZh : guide.htmlEn;
  const faqs = isZh ? guide.faqsZh : guide.faqsEn;
  const faqHtml = faqs.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('');
  const jsonLd = JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description: desc,
      author: { '@type': 'Organization', name: 'RolePriceBench' },
      publisher: { '@type': 'Organization', name: 'RolePriceBench' },
      mainEntityOfPage: `${SITE.origin}${base}/guides/${guide.slug}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ]);
  return layout({
    lang,
    title: `${title} — RolePriceBench`,
    desc,
    path: `${base}/guides/${guide.slug}`,
    jsonLd,
    body: `<article class="rp-article"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(desc)}</p>${htmlBody}<h2>${isZh ? '常见问题' : 'Frequently Asked Questions'}</h2>${faqHtml}<p style="margin-top:26px"><a class="rp-btn rp-btn-primary" href="${base}/app">${isZh ? '在 RolePriceBench 中实测 →' : 'Try this in RolePriceBench →'}</a></p></article>`,
  });
}

export function renderLegal(lang, kind) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const isPriv = kind === 'privacy';
  const title = isPriv ? (isZh ? '隐私政策' : 'Privacy Policy') : (isZh ? '服务条款' : 'Terms of Service');
  const body = isPriv
    ? `<div class="rp-article"><h1>${title}</h1><p>${isZh
      ? '全部角色阶梯价表核算、倒挂检测与 5,000 行 CSV 审核均直接在您的浏览器内存中完成，到岸成本表格不会上传服务器。仅在您主动创建 90 天只读简报链接时，我们才会存储账号哈希值与经过脱敏的汇总摘要，并支持随时撤回。'
      : 'All role-pricing checks, inversion scans, and 5,000-row CSV audits execute strictly inside your browser memory. We store an account hash and redacted brief summary only when you explicitly create a 90-day revocable share link.'}</p></div>`
    : `<div class="rp-article"><h1>${title}</h1><p>${isZh
      ? 'RolePriceBench 仅作价格簿规划、格式审核与静态阶梯表展示参考，不构成法律、反垄断定价或正式财务审计意见。专业版为 $19 一次买断，支持 14 天退款。'
      : 'RolePriceBench provides price-book planning, CSV format checks, and static HTML table exports for reference only. It is not legal, antitrust, or formal accounting advice. Pro is $19 one-time with a 14-day refund window.'}</p></div>`;
  return layout({ lang, title: `${title} — RolePriceBench`, desc: title, path: `${base}/${kind}`, body });
}

export function renderShareView(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const script = `<script type="module">
const out = document.getElementById('share-view');
const t = new URLSearchParams(location.search).get('t') || '';
if (!t) { out.textContent = '${isZh ? '缺少简报令牌。' : 'Missing share token.'}'; }
else {
  fetch('/api/shares/view?t=' + encodeURIComponent(t)).then(r => r.json()).then(d => {
    if (!d.ok) { out.textContent = '${isZh ? '简报链接无效或已撤回。' : 'Share link is invalid, expired, or revoked.'}'; return; }
    const p = d.payload || {};
    out.innerHTML = '<h2>' + d.title + '</h2><p>SKU: <strong>' + (p.sku || '') + '</strong> · ${isZh ? '最低毛利' : 'Min Margin'}: <strong>' + (p.minMarginPct ?? 0) + '%</strong> · ${isZh ? '角色倒挂' : 'Role Inv.'}: <strong>' + (p.roleInversions ?? 0) + '</strong> · ${isZh ? '阶梯倒挂' : 'Tier Inv.'}: <strong>' + (p.tierInversions ?? 0) + '</strong></p>';
  }).catch(() => { out.textContent = '${isZh ? '加载失败。' : 'Failed to load brief.'}'; });
}
</script>`;
  return layout({
    lang,
    title: isZh ? 'RolePriceBench 90 天只读价表简报' : 'RolePriceBench 90-Day Price-Book Brief',
    desc: isZh ? '只读脱敏角色价表核验简报。' : 'Read-only redacted role-pricing audit brief.',
    path: `${base}/share`,
    body: `<div class="rp-wrap"><section class="rp-sec"><div class="rp-sheet" id="share-view">${isZh ? '正在读取简报…' : 'Loading price-book brief…'}</div></section></div>`,
    script,
  });
}
