export default {
  slug: 'zero-js-html-tiered-pricing-table-for-woocommerce-and-shopify',
  titleEn: 'Zero-JS HTML Tiered Pricing Table Under 2 KB for WooCommerce & Shopify (2026)',
  titleZh: '不足 2 KB 的零脚本 HTML 阶梯价目表制作与性能指南（2026）',
  descEn: 'Replace heavy storefront pricing widgets with semantic, accessible, zero-JavaScript HTML tables that load instantaneously and never leak unit COGS.',
  descZh: '用结构清晰、无脚本、体积不足 2 KB 的原生 HTML 表格替代沉重前端价格插件，加载更快且绝不泄露成本。',
  htmlEn: `
<p>Shoppers researching wholesale cartons or salon refills do not wait around for a 140 KB pricing widget bundle to hydrate before checking your quantity breaks. Heavy dynamic table plugins frequently trigger late layout shifts (CLS), block Largest Contentful Paint (LCP), and duplicate inline JSON payloads that expose internal pricing metadata right inside page source.</p>
<p>A semantic, zero-JavaScript HTML tiered pricing table solves every one of those problems simultaneously. Clocking in under 1.2 KB uncompressed—and smaller than 600 bytes over Brotli—a plain table renders directly in the initial HTML document, parses reliably for screen readers and search bots, and strips internal <code>unit_cogs</code> automatically before you paste it into WooCommerce, Shopify, Webflow, or a PDF quote sheet.</p>

<h2>Payload &amp; Core Web Vitals Comparison</h2>
<p>Review how a plain RolePriceBench HTML snippet compares against typical interactive pricing table extensions aligned with <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">Google Core Web Vitals guidance</a>. Smaller HTML tables eliminate script parsing delays on mid-range mobile devices while guaranteeing price breaks stay visible even inside strict corporate email previews.</p>
<table>
<thead><tr><th>Pricing Table Approach</th><th>Added JS Bundle</th><th>Added CSS</th><th>Layout Shift (CLS)</th><th>Works in Email Quotes?</th></tr></thead>
<tbody>
<tr><td>Heavy plugin table widget</td><td>95 – 180 KiB</td><td>20 – 45 KiB</td><td>Often 0.08 – 0.18</td><td>No (requires browser scripts)</td></tr>
<tr><td>Embedded third-party iframe</td><td>120+ KiB + TLS roundtrip</td><td>External</td><td>Often &gt; 0.12</td><td>No (blocked by mail clients)</td></tr>
<tr><td>Raster screenshot PNG table</td><td>0 KiB</td><td>0 KiB</td><td>0.00 if sized</td><td>Poor (blurry, inaccessible, non-searchable)</td></tr>
<tr><td>RolePriceBench zero-JS HTML</td><td><strong>0 KiB</strong></td><td>Inline minimal styles</td><td><strong>0.00</strong></td><td><strong>Yes — crisp &amp; selectable</strong></td></tr>
</tbody>
</table>

<h2>Accessibility Rules for Multi-Role HTML Tables</h2>
<p>To keep pricing matrices readable for keyboard users, assistive screen readers, and automated crawlers, follow the <a href="https://www.w3.org/WAI/tutorials/tables/" target="_blank" rel="noopener">W3C Web Accessibility Tutorials for tables</a> alongside the <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">MDN HTML table reference</a>. Four tiny structural tags raise accessibility without adding a single byte of JavaScript:</p>
<table>
<thead><tr><th>HTML Attribute / Tag</th><th>Exact Purpose</th><th>Common Mistake to Avoid</th><th>RolePriceBench Output</th></tr></thead>
<tbody>
<tr><td><code>&lt;caption&gt;</code></td><td>Announces SKU name &amp; title before reading cells</td><td>Using unlinked <code>&lt;div&gt;</code> headings outside table</td><td>Included automatically on line 2</td></tr>
<tr><td><code>&lt;thead&gt;</code> &amp; <code>scope="col"</code></td><td>Links every price cell back to its quantity tier</td><td>Using bold <code>&lt;td&gt;</code> cells as visual headers</td><td>Explicit <code>1+</code>, <code>10+</code>, <code>25+</code>, <code>100+</code> headers</td></tr>
<tr><td><code>&lt;th scope="row"&gt;</code></td><td>Names buyer role (Retail, VIP, Wholesale, Distributor)</td><td>Leaving first column as plain unindexed <code>&lt;td&gt;</code></td><td>Every row carries role scope</td></tr>
<tr><td><code>border-collapse:collapse</code></td><td>Crisp single-pixel grid lines without extra wrappers</td><td>Stacking nested bordered cards around every cell</td><td>Clean collapsed inline rules</td></tr>
</tbody>
</table>

<h2>Exact Cost-Redaction Safety Guarantee</h2>
<p>Merchants occasionally paste HTML exported directly from ERP tools only to discover <code>data-cost="18.00"</code> or hidden <code>&lt;span class="margin"&gt;</code> elements still embedded inside the DOM. Anyone pressing Inspect Element—including competitors and wholesale prospects—immediately sees your true landed cost.</p>
<p>RolePriceBench takes the opposite design: its card generator accepts only SKU, title, quantity break headers, role labels, and formatted selling prices. Internal <code>unit_cogs</code>, supplier names, and margin percentages are never serialized into the HTML string at all. Every exported snippet also appends a brief reference-schedule disclaimer reflecting clear communication norms from the <a href="https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business" target="_blank" rel="noopener">FTC advertising guidance for small businesses</a>.</p>
<table>
<thead><tr><th>Field Inside Studio</th><th>Included in Exported Card?</th><th>Included in 90-Day Share Link?</th><th>Security Reason</th></tr></thead>
<tbody>
<tr><td>SKU &amp; Product Title</td><td>Yes</td><td>Yes</td><td>Identifies item clearly for buyer sign-off</td></tr>
<tr><td>Quantity breaks (1+, 10+, etc.)</td><td>Yes</td><td>Yes</td><td>Defines order break rules unambiguously</td></tr>
<tr><td>Role selling prices</td><td>Yes (escaped HTML)</td><td>Yes</td><td>Core quote information requested by buyer</td></tr>
<tr><td><code>unit_cogs</code> &amp; Margin %</td><td><strong>Never</strong></td><td><strong>Never</strong></td><td>Protects supplier pricing &amp; profit confidentiality</td></tr>
</tbody>
</table>

<h2>Where to Paste Your Zero-JS Snippet Across Platforms</h2>
<p>Because the exported block contains pure inline-styled HTML with zero external scripts or web fonts, it pastes cleanly into nearly every storefront editor and trade portal in under thirty seconds:</p>
<table>
<thead><tr><th>Platform</th><th>Recommended Placement</th><th>Public vs Private Tip</th><th>Mobile Check</th></tr></thead>
<tbody>
<tr><td>WooCommerce</td><td>Product short description or Custom HTML block</td><td>Hide Wholesale/Distributor rows unless logged in</td><td>Wrap in <code>overflow-x:auto</code> container</td></tr>
<tr><td>Shopify</td><td>Product description HTML view or Liquid section</td><td>Pair Retail + VIP public table; send B2B rows via draft email</td><td>Test 320px &amp; 390px phone widths</td></tr>
<tr><td>Webflow / Framer</td><td>Native Embed component</td><td>Set clean light canvas so ink contrast passes 7:1</td><td>Keep table width responsive (<code>100%</code>)</td></tr>
<tr><td>B2B Email / Help Desk</td><td>HTML reply or Notion/PDF trade kit</td><td>Include effective date and validity note</td><td>Zero script blocking in Outlook/Gmail</td></tr>
</tbody>
</table>

<h2>Public Retail Card vs Private Trade Card Split</h2>
<p>A subtle advantage of generating static cards from RolePriceBench is the toggle between publishing your <strong>full 4-role matrix</strong> (ideal for verified B2B sales quotes) and exporting only <strong>public Retail &amp; VIP rows</strong> (ideal for indexed product pages where Wholesale rates should remain confidential). Compare byte sizes and exposure risks across both options below:</p>
<table>
<thead><tr><th>Export Mode</th><th>Rows Shown</th><th>Typical HTML Size</th><th>Best Channel</th><th>Leakage Risk</th></tr></thead>
<tbody>
<tr><td>Public Retail + VIP card</td><td>2 rows × 4 tiers</td><td>~680 – 780 B</td><td>Public WooCommerce / Shopify product page</td><td>None (MAP compliant, no trade rates)</td></tr>
<tr><td>Full 4-role trade sheet</td><td>4 rows × 4 tiers</td><td>~960 – 1,180 B</td><td>Authenticated dealer portal or email quote</td><td>None if gated &amp; COGS redacted</td></tr>
<tr><td>Comparison w/ SaaS plugin</td><td>Extra dynamic DOM</td><td>95,000+ B scripts</td><td>Live cart-level price swap only</td><td>Risk of hidden metadata leaking</td></tr>
</tbody>
</table>

<h2>Pairing Fast Cards With Live Checkout Plugins</h2>
<p>Remember a clean architectural division of labor: keep <a href="https://woocommerce.com/products/role-based-pricing-for-woocommerce/" target="_blank" rel="noopener">Role Based Pricing</a> or <a href="https://woocommerce.com/products/tiered-pricing-table-for-woocommerce/" target="_blank" rel="noopener">Tiered Pricing Table</a> focused purely on applying verified discounts inside cart and checkout calculation, while rendering your product-page tier display as fast, static HTML. Pair that habit with <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV imports</a> and <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV formula escaping</a>, plus a quick review of <a href="https://stripe.com/pricing" target="_blank" rel="noopener">public processing fees</a> so every price cell remains profitable on mobile and desktop alike.</p>
<h2>Complete Sample Structure Under 1,200 Bytes</h2>
<p>Store teams often appreciate seeing why a semantic HTML card stays so tiny compared against third-party storefront widgets. Inside RolePriceBench Tab 4, the generator prints a compact <code>&lt;table&gt;</code> block containing inline border-collapse rules, right-aligned monospace numbers, accessible row and column scopes, and a single muted disclaimer line at the bottom. Zero external stylesheet requests, zero webfont downloads, zero hidden cost attributes, and zero executable script tags enter your page source.</p>
<p>When pasting into Shopify Liquid sections, WordPress Custom HTML blocks, Webflow Embed widgets, or wholesale PDF generators, verify four visual checks immediately: confirm tabular digits stay vertically lined up so buyers compare $35.00 against $31.50 effortlessly; ensure text contrast between ink color and background passes WCAG AA comfortably; verify narrow 320px and 390px phone screens scroll horizontally inside a local wrapper rather than widening the entire page; and double-check that every displayed tier matches your actual checkout discount rule.</p>
<table>
<thead><tr><th>Visual &amp; QA Check</th><th>Pass Target</th><th>How to Inspect Fast</th><th>If It Fails</th></tr></thead>
<tbody>
<tr><td>Byte size uncompressed</td><td>Under 2,048 bytes</td><td>Check live byte badge in Tab 4</td><td>Shorten overly long SKU marketing titles</td></tr>
<tr><td>Zero internal cost leak</td><td>No <code>unit_cogs</code> string</td><td>Press Ctrl+F for exact cost value</td><td>Confirm you copied from Tab 4 card box</td></tr>
<tr><td>Zero script tags</td><td>0 <code>&lt;script&gt;</code> matches</td><td>Search exported text before pasting</td><td>Avoid mixing third-party widget code</td></tr>
<tr><td>Mobile 320px safety</td><td>No full-page horizontal scroll</td><td>Resize browser devtools to 320×800</td><td>Wrap table inside <code>overflow-x:auto</code> div</td></tr>
</tbody>
</table>
<h2>Practical Search Indexing and Structured Price Clarity</h2>
<p>Because static HTML pricing tables sit right in the server-delivered document, both human buyers and search crawlers interpret quantity breaks reliably without executing JavaScript rendering queues. Clear captions and consistent column headers reduce confusion when a buyer lands directly from a bulk search query like "wholesale stainless anchor bolt box 100 pack pricing" or "1L botanical shampoo refill case tiers." Keep Wholesale and Distributor rows behind authenticated portals whenever your distribution strategy requires private trade pricing, and expose only public Retail and VIP tiers to public search indexes.</p>
<h2>Maintenance Checklist After Every Price Change</h2>
<p>A static table earns its speed advantage only when updated consistently alongside your checkout rules. Build one fast release habit whenever raw materials shift or seasonal promos launch: update your RolePriceBench matrix first, re-run the RP01–RP10 checklist to confirm zero inversions or MAP violations, copy the refreshed under-2-KB HTML snippet straight into your product description or quote kit, and place one quick test order per affected buyer role to confirm the cart matches every displayed penny.</p>
<p><strong>Operational note:</strong> Exported HTML snippets show user-provided reference schedules only and include no live cart logic, tax calculations, or legal binding warranty. Confirm checkout cart totals match your displayed table whenever pricing updates occur.</p>
`,
  htmlZh: `
<p>前来采购批发整箱或沙龙补充装的买家，根本没耐心等一个 140 KB 的前端价格插件脚本慢慢加载完才看清起订价。沉重的动态价格表不仅容易引发页面跳动（CLS）、拖慢首屏渲染（LCP），还经常在网页源代码里夹带多余的 JSON 字段，一不小心就把内部定价信息暴露在外。</p>
<p>一段结构标准的零脚本纯 HTML 阶梯价目表，可以一次性解决上面全部痛点。未压缩体积不到 1.2 KB（经 Brotli 压缩后甚至不足 600 字节），随首屏 HTML 一起瞬时显示，屏幕阅读器和搜索引擎都能直接读懂，而且在导出前会自动剔除所有 <code>unit_cogs</code> 成本字段，可直接贴进 WooCommerce、Shopify、Webflow 或邮件报价单里。</p>

<h2>体积与核心网页性能指标对比</h2>
<p>对照 <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">核心网页性能（Core Web Vitals）建议</a>，看看纯静态 HTML 价目卡和常见动态方案的直观差距。零脚本表格在中低端手机上零解析等待，即使在拦截脚本的企业邮箱里也能完整显示清晰文字：</p>
<table>
<thead><tr><th>价目表实现方式</th><th>额外 JS 脚本</th><th>额外样式表</th><th>布局跳动（CLS）</th><th>能否放进报价邮件</th></tr></thead>
<tbody>
<tr><td>重型动态表格插件</td><td>95 – 180 KiB</td><td>20 – 45 KiB</td><td>常见 0.08 – 0.18</td><td>不能（邮件拦截脚本）</td></tr>
<tr><td>第三方内嵌框架 iframe</td><td>120+ KiB + 外部连接</td><td>外部加载</td><td>常见 &gt; 0.12</td><td>不能</td></tr>
<tr><td>截图 PNG 表格图片</td><td>0 KiB</td><td>0 KiB</td><td>指定宽高后 0.00</td><td>体验差（模糊且无法选中复制）</td></tr>
<tr><td>RolePriceBench 零脚本 HTML</td><td><strong>0 KiB</strong></td><td>精简行内样式</td><td><strong>0.00</strong></td><td><strong>可以 — 清晰且可选中复制</strong></td></tr>
</tbody>
</table>

<h2>提升多角色价表可读性的四个基础标签</h2>
<p>想让多行多列的价格表既对键盘与读屏用户友好，又方便搜索引擎准确理解，遵循 <a href="https://www.w3.org/WAI/tutorials/tables/" target="_blank" rel="noopener">W3C 表格无障碍指南</a> 和 <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">MDN HTML 表格参考</a> 即可，完全不需要写一行脚本：</p>
<table>
<thead><tr><th>HTML 标签 / 属性</th><th>实际作用</th><th>常见错误写法</th><th>RolePriceBench 导出效果</th></tr></thead>
<tbody>
<tr><td><code>&lt;caption&gt;</code></td><td>先读出商品编号与名称，再读价格格</td><td>在表格外随便放一个无关联标题块</td><td>默认生成在表格最顶部</td></tr>
<tr><td><code>&lt;thead&gt;</code> + <code>scope="col"</code></td><td>将每格单价关联到对应的起订量列</td><td>仅用加粗普通单元格充当表头</td><td>清晰标注 1+、10+、25+、100+</td></tr>
<tr><td><code>&lt;th scope="row"&gt;</code></td><td>明确标注每行对应的买家角色身份</td><td>第一列全部使用普通单元格</td><td>四类买家角色均带行级标记</td></tr>
<tr><td><code>border-collapse:collapse</code></td><td>单像素清爽细线，结构轻盈不拥挤</td><td>在表格里层层嵌套带边框子容器</td><td>简洁紧凑的行内细线样式</td></tr>
</tbody>
</table>

<h2>严格剥离成本字段的安全机制</h2>
<p>不少商家曾直接复制 ERP 导出的 HTML 片段，结果代码里偷偷藏着 <code>data-cost="18.00"</code> 或隐藏的毛利率属性。竞争对手或批发客户只要按一下右键查看源码，就能把底牌看得一清二楚。</p>
<p>RolePriceBench 从机制上杜绝这个问题：导出器只接收商品编号、名称、数量阶梯、角色名称和对外售价，压根不会把 <code>unit_cogs</code>、供应商信息或毛利率传进 HTML 字符串。同时卡片底部会附上一行简明参考说明，呼应 <a href="https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business" target="_blank" rel="noopener">清晰商业标价披露原则</a>：</p>
<table>
<thead><tr><th>工作台字段</th><th>导出价目卡是否包含</th><th>90 天脱敏简报是否包含</th><th>设计原因</th></tr></thead>
<tbody>
<tr><td>SKU 编号与商品名称</td><td>包含</td><td>包含</td><td>方便买家一眼确认对应货号</td></tr>
<tr><td>数量起订档（1+、10+ 等）</td><td>包含</td><td>包含</td><td>明确告知享折扣的最小订购量</td></tr>
<tr><td>各角色对外售价</td><td>包含（已安全转义）</td><td>包含</td><td>报价沟通的核心信息</td></tr>
<tr><td>进货成本与毛利率</td><td><strong>绝不包含</strong></td><td><strong>绝不包含</strong></td><td>严格保护内部采购底价与利润空间</td></tr>
</tbody>
</table>

<h2>在常见建站平台中的粘贴位置建议</h2>
<p>由于导出片段只有纯 HTML 和精简行内样式，不依赖任何外部脚本或字体，几乎三十秒就能贴进主流电商平台或报价文档：</p>
<table>
<thead><tr><th>使用平台</th><th>推荐粘贴位置</th><th>公开与私密展示建议</th><th>手机端检查要点</th></tr></thead>
<tbody>
<tr><td>WooCommerce</td><td>商品短描述或自定义 HTML 块</td><td>未登录页仅保留零售与会员行</td><td>外层加横向滚动避免窄屏挤出</td></tr>
<tr><td>Shopify</td><td>商品描述 HTML 模式或 Liquid 区块</td><td>前台放公开行，全量表用于批发邮件</td><td>测试 320 与 390 像素窄屏显示</td></tr>
<tr><td>Webflow / Framer</td><td>原生 Embed 嵌入模块</td><td>搭配浅色背景确保文字对比度足够</td><td>保持表格宽度 <code>100%</code> 自适应</td></tr>
<tr><td>企业报价邮件 / 文档</td><td>HTML 正文或导出 PDF 报价册</td><td>附上生效日期与有效期限提示</td><td>无脚本拦截，常见邮箱正常展示</td></tr>
</tbody>
</table>

<h2>公开两行卡片与全量四行报价卡怎么选</h2>
<p>在 RolePriceBench 工作台第 4 页签，导出卡片分为两种常见用途：面向搜索流量的商品页建议只公开零售与会员两行，面向已认证经销商的邮件或后台门户才放出全部四行。下面对比两者的体积与适用场景：</p>
<table>
<thead><tr><th>导出模式</th><th>展示行数</th><th>常见 HTML 字节数</th><th>最适合投放的位置</th><th>泄露风险</th></tr></thead>
<tbody>
<tr><td>公开精简版（零售 + 会员）</td><td>2 行 × 4 档</td><td>约 680 – 780 B</td><td>可被收录的商品详情页</td><td>无（不暴露批发底价与成本）</td></tr>
<tr><td>完整合作版（四类角色）</td><td>4 行 × 4 档</td><td>约 960 – 1,180 B</td><td>登录后可见门户或邮件报价单</td><td>脱敏无成本，安全可控</td></tr>
<tr><td>动态前端表格插件</td><td>附加大量脚本 DOM</td><td>95,000+ B 脚本</td><td>仅适合结账实算逻辑</td><td>须额外核查是否藏有隐藏字段</td></tr>
</tbody>
</table>

<h2>动静分离：结账用插件，展示用纯表格</h2>
<p>最省心又快速的搭配策略是分工明确：把 <a href="https://woocommerce.com/products/role-based-pricing-for-woocommerce/" target="_blank" rel="noopener">Role Based Pricing</a> 或 <a href="https://woocommerce.com/products/tiered-pricing-table-for-woocommerce/" target="_blank" rel="noopener">Tiered Pricing Table</a> 专注留在后台购物车与结算时扣减价格，把商品页上的价格展示表换成极轻的静态 HTML 卡片。配合 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV 标准</a>、<a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV 防注入转义</a> 以及 <a href="https://stripe.com/pricing" target="_blank" rel="noopener">收款费率核对</a>，既保住页面加载速度，又确保成交价与展示价完全一致。</p>
<h2>不足 1,200 字节的简洁代码结构说明</h2>
<p>不少运营好奇为什么纯 HTML 价目卡体积能压得这么小。在 RolePriceBench 工作台第 4 页签里，生成器只输出一段紧凑的 <code>&lt;table&gt;</code>，内含单像素细线合并样式、靠右排版的等宽数字、语义清晰的行列标题以及底部一行简短参考说明。不请求任何外部样式表，不加载额外字体文件，不包含任何隐藏成本字段，也不写入任何脚本标签。</p>
<p>粘贴进 Shopify Liquid 区块、WordPress 自定义 HTML 模块、Webflow 嵌入组件或批发 PDF 报价册后，建议立即检查四件事：第一，价格数字小数点是否整齐方便买家横向比较；第二，文字与浅底背景之间的对比度是否清晰好读；第三，用 320 和 390 像素窄屏手机打开时，表格是否在自身容器内横向滑动而不撑宽整页；第四，每一档展示价格是否与后台购物车实付折扣一致。</p>
<table>
<thead><tr><th>发版前自检项</th><th>达标线</th><th>快速核查办法</th><th>未达标时怎么办</th></tr></thead>
<tbody>
<tr><td>未压缩字节体积</td><td>低于 2,048 字节</td><td>直接查看第 4 页签实时体积徽章</td><td>精简过长的商品营销副标题</td></tr>
<tr><td>零内部成本泄露</td><td>不含成本数值</td><td>按 Ctrl+F 搜索真实进货价数字</td><td>确认从第 4 页签专用复制框获取</td></tr>
<tr><td>零可执行脚本</td><td>0 处脚本标签</td><td>粘贴前检查是否含 script 字样</td><td>避免混入第三方动态挂件片段</td></tr>
<tr><td>320 像素窄屏安全</td><td>整页无横向滚动</td><td>在浏览器开发者工具调至 320 宽度</td><td>外层加上横向滚动包裹容器</td></tr>
</tbody>
</table>
<h2>更利于搜索理解与日常维护的小习惯</h2>
<p>静态表格直接写在服务端返回的首屏网页里，买家与搜索引擎都无需等待脚本执行即可准确读出起订量与单价区间。当采购商直接搜索“不锈钢膨胀螺栓 100 盒批发价”或“1L 洗发水补充装整箱阶梯价”时，语义清晰的表格更容易被完整呈现。每次原材料涨价或大促结束后，养成统一节奏：先在工作台修订矩阵并确认 RP01–RP10 全部通过，再复制最新静态卡片更新商品页，最后用测试账号下一笔小单确认结账页与表格分毫不差。</p>
<p><strong>使用边界说明：</strong>导出的 HTML 片段仅作价格参考展示，不包含动态购物车计价、税费计算或具有法律效力的报价承诺；每次改价后请务必复核结账实付金额是否与展示表格一致。</p>
`,
  faqsEn: [
    ['How large is the HTML snippet exported by RolePriceBench?', 'A full 4-role by 4-quantity table typically weighs 960 to 1,250 bytes uncompressed—well below the 2 KB cap and roughly half a kilobyte compressed.'],
    ['Why use HTML instead of taking a screenshot of a spreadsheet?', 'Plain HTML stays razor-sharp on retina screens, reads properly for assistive tools, works in search indexing, and lets buyers highlight and copy prices directly.'],
    ['Can a buyer inspect source to uncover my unit COGS?', 'No. Internal unit COGS and margin percentages are omitted at generation time and never embedded inside comments or hidden data attributes.'],
    ['Will the card break on 320px mobile screens?', 'Wrap pasted snippets inside an overflow-x:auto container on tight mobile layouts so shoppers scroll cleanly sideways without pushing the whole page wider.'],
    ['Does a zero-JS HTML table update prices automatically in WooCommerce?', 'No. Treat it as a fast static display card; regenerate or update it whenever your role matrix changes, and let your checkout plugin enforce cart math.'],
    ['Can I strip Wholesale and Distributor rows for public product pages?', 'Yes. Export the public Retail and VIP view for indexed product pages while emailing the full 4-role trade sheet strictly to vetted accounts.'],
  ],
  faqsZh: [
    ['RolePriceBench 导出的 HTML 价目卡有多大？', '完整的 4 行 4 档表格未压缩通常只有 960 至 1,250 字节，远低于 2 KB 上限，压缩传输后仅几百字节。'],
    ['为什么不直接截图贴一张 Excel 表格？', '纯 HTML 在高清屏上始终锐利，支持屏幕阅读器和搜索引擎抓取，买家还可以直接选中复制具体价格数字。'],
    ['买家右键查看网页源码能看到我的进货成本吗？', '绝对不能。生成卡片时直接剔除成本与毛利率，不会留进任何注释或隐藏属性里。'],
    ['贴到手机端 320 像素窄屏上会把页面撑宽吗？', '粘贴时外层包裹一个横向滚动容器，窄屏用户即可轻松左右滑动查看完整表格，不会撑破整页排版。'],
    ['零脚本静态表会自己同步购物车里的价格吗？', '不会。它负责极速、清晰地展示参考价表；每当矩阵调价后同步更新一次即可，实时结算仍由电商插件处理。'],
    ['公开商品页可以只展示零售和会员两行吗？', '可以。把仅含零售与会员的精简版放到公开商品页，全量四角色表则只发给审核通过的合作客户。'],
  ],
};
