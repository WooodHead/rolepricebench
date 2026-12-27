export default {
  slug: 'bulk-5000-row-customer-role-price-book-csv-audit-checklist',
  titleEn: 'Bulk 5,000-Row Customer Role Price Book CSV Audit Checklist (2026)',
  titleZh: '5,000 行多角色价表 CSV 批量审核与防错清单（2026）',
  descEn: 'Audit large wholesale price books locally inside browser memory for duplicate role tiers, formula injection risks, inversions, and below-cost errors.',
  descZh: '在浏览器本地内存中审核最多 5,000 行多角色价表 CSV，一次性筛出重复阶梯、公式风险、价格倒挂与亏本单元格。',
  htmlEn: `
<p>Editing four cells on a flagship hero SKU takes thirty seconds. Uploading a 4,200-row seasonal wholesale CSV across 300 SKUs and four buyer roles is where silent disasters enter production. One Excel auto-fill mistake turns <code>qty 100</code> above <code>qty 25</code>, one stale copy-paste leaves duplicate <code>(HW-SS-BOLT100, wholesale, 1)</code> rows competing unpredictably during import, and one stray <code>=CMD(...)</code> formula triggers spreadsheet warnings inside your sales rep’s desktop app.</p>
<p>Before passing any CSV file into <a href="https://woocommerce.com/products/role-based-pricing-for-woocommerce/" target="_blank" rel="noopener">Role Based Pricing</a>, <a href="https://woocommerce.com/products/tiered-pricing-table-for-woocommerce/" target="_blank" rel="noopener">Tiered Pricing Table</a>, or <a href="https://woocommerce.com/products/wholesale-for-woocommerce/" target="_blank" rel="noopener">Wholesale Pricing</a>, run a structured pre-import sweep strictly inside local browser memory. Checking 5,000 rows takes under half a second and leaves zero confidential COGS data on remote servers.</p>

<h2>Required Six-Column CSV Schema</h2>
<p>Keep your exchange format tight, predictable, and compliant with <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV syntax rules</a>. Header names match case-insensitively and extra quotation marks containing commas inside SKU titles are parsed safely without splitting columns mid-row.</p>
<table>
<thead><tr><th>Column Name</th><th>Data Type</th><th>Valid Example</th><th>Rule Checked</th></tr></thead>
<tbody>
<tr><td><code>sku</code></td><td>Non-empty text</td><td><code>HW-SS-BOLT100</code></td><td>Required; scanned for leading formula characters</td></tr>
<tr><td><code>role</code></td><td>Normalized role ID</td><td><code>retail</code>, <code>vip</code>, <code>wholesale</code>, <code>distributor</code></td><td>Mapped to strict privilege rank 0 -&gt; 3</td></tr>
<tr><td><code>min_qty</code></td><td>Positive integer</td><td><code>1</code>, <code>10</code>, <code>25</code>, <code>100</code></td><td>Must be ≥ 1; unique per <code>(sku, role)</code></td></tr>
<tr><td><code>unit_price</code></td><td>Positive decimal</td><td><code>35.00</code></td><td>Checked vs COGS, MAP, tier &amp; role neighbors</td></tr>
<tr><td><code>unit_cogs</code></td><td>Positive decimal</td><td><code>18.00</code></td><td>Used locally; stripped from public HTML card</td></tr>
<tr><td><code>map_floor</code></td><td>Decimal (0 if none)</td><td><code>38.00</code></td><td>Enforced on Retail and VIP public tiers</td></tr>
</tbody>
</table>

<h2>All Seven Automated Row Flags Explained</h2>
<p>Every row audited inside RolePriceBench Tab 3 receives zero or more deterministic flags. Use this reference table to prioritize fixes from critical margin-bleed errors down to minor hygiene warnings before exporting your sanitized CSV:</p>
<table>
<thead><tr><th>Flag Tag</th><th>Severity</th><th>Trigger Condition</th><th>How to Resolve</th></tr></thead>
<tbody>
<tr><td><code>BELOW_COGS</code></td><td>Critical</td><td><code>unit_price &lt; unit_cogs</code></td><td>Raise price or verify unit pack count vs case COGS</td></tr>
<tr><td><code>FORMULA_RISK</code></td><td>Critical</td><td>Cell begins with <code>= + - @ \t \r</code> (non-numeric)</td><td>Export Safe CSV to prefix leading single quote</td></tr>
<tr><td><code>MISSING_FIELD</code></td><td>Critical</td><td>Empty SKU/role or non-positive qty/price</td><td>Fill missing cells or remove blank trailing rows</td></tr>
<tr><td><code>DUPLICATE_ROLE_TIER</code></td><td>High</td><td>Same <code>(sku, role, min_qty)</code> appears twice</td><td>Delete obsolete override row before re-importing</td></tr>
<tr><td><code>TIER_INVERSION</code></td><td>High</td><td>Higher <code>min_qty</code> costs more within same role</td><td>Sort by qty ascending and correct stray override</td></tr>
<tr><td><code>ROLE_INVERSION</code></td><td>High</td><td>Lower rank role cheaper than higher rank at same qty</td><td>Lower Wholesale/Distributor row or raise Retail/VIP</td></tr>
<tr><td><code>BELOW_MAP_FLOOR</code></td><td>Medium</td><td>Retail or VIP <code>unit_price &lt; map_floor</code></td><td>Raise public tier above MAP or confirm promo pause</td></tr>
</tbody>
</table>

<h2>Why Formula Injection Escaping Matters for Sales Teams</h2>
<p>Wholesale price books circulate constantly between warehouse admins, external sales reps, freelance virtual assistants, and ERP exports. As documented in the <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV Injection reference</a>, text cells starting with <code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>, tab, or carriage return can be evaluated as executable expressions when opened inside desktop spreadsheet software.</p>
<p>RolePriceBench inspects every text field, escapes risky strings by prefixing a literal single quote (<code>'</code>) inside <strong>Export Safe CSV</strong>, and adds a UTF-8 BOM (<code>\uFEFF</code>) so multilingual role names render cleanly in Excel without garbled characters. Crucially, genuine negative numbers inside numeric cost fields are exempted properly from false-positive formula warnings, preventing noisy alert fatigue on real adjustment lines.</p>

<h2>Five Common Spreadsheet Export Traps</h2>
<p>Even well-organized teams stumble on silent export formatting quirks inside desktop spreadsheet suites. Audit these five items whenever importing a new supplier season sheet:</p>
<table>
<thead><tr><th>Spreadsheet Trap</th><th>Symptom Inside CSV</th><th>Root Cause</th><th>Quick Fix</th></tr></thead>
<tbody>
<tr><td>Currency symbol inside cell</td><td><code>$35.00</code> instead of <code>35.00</code></td><td>Formatted text copied as string</td><td>Strip <code>$</code> / commas; use pure decimals</td></tr>
<tr><td>Scientific notation on SKUs</td><td><code>1.23E+11</code> replaces UPC/SKU</td><td>Excel auto-typed numeric SKU column</td><td>Import SKU column explicitly as Text</td></tr>
<tr><td>Mixed casing on roles</td><td><code>Wholesale</code> vs <code>wholesale</code></td><td>Multiple staff editing one shared sheet</td><td>Normalize lowercase before final upload</td></tr>
<tr><td>Blank ghost rows at EOF</td><td>100 empty <code>,,,,,</code> lines trigger errors</td><td>Cleared cell contents without deleting rows</td><td>Remove empty trailing lines prior to save</td></tr>
<tr><td>Case COGS mixed with unit price</td><td><code>unit_cogs = 216</code> vs <code>unit_price = 28</code></td><td>12-pack carton cost pasted beside unit price</td><td>Verify every row compares identical pack units</td></tr>
</tbody>
</table>

<h2>Safe Free-vs-Pro Row Workflow for Operations Teams</h2>
<p>Testing a small sample before upgrading prevents wasted effort. The free plan audits up to <strong>20 rows per pass</strong> with full access to all seven flag rules, letting your team validate column mapping and check hero SKUs instantly. Unlocking Pro once ($19, or $14.25 with <code>WELCOME25</code>) expands capacity straight to <strong>5,000 rows locally</strong>, unlocks safe escaped CSV downloads, and enables 90-day read-only brief links without ever transmitting your spreadsheet to remote storage.</p>
<table>
<thead><tr><th>Workflow Stage</th><th>Row Volume</th><th>Suggested Plan</th><th>Time Required</th></tr></thead>
<tbody>
<tr><td>Schema &amp; header dry run</td><td>8 – 20 hero rows</td><td>Free tier</td><td>1 minute</td></tr>
<tr><td>Core category quarterly check</td><td>200 – 1,000 rows</td><td>Pro ($19 once)</td><td>3 – 5 minutes</td></tr>
<tr><td>Full hybrid B2B catalog reset</td><td>1,000 – 5,000 rows</td><td>Pro ($19 once)</td><td>10 minutes incl. fixes</td></tr>
<tr><td>Annual review w/ sales reps</td><td>Sanitized totals only</td><td>Pro 90-day brief</td><td>2 minutes to share</td></tr>
</tbody>
</table>

<h2>Completing Your Pre-Import Verification Routine</h2>
<p>Before updating production prices, align every team artifact with public best practices: double-check gross profit buffer against <a href="https://stripe.com/pricing" target="_blank" rel="noopener">public processing rates</a> and <a href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs" target="_blank" rel="noopener">small-business costing fundamentals</a>, keep front-end product tables compliant with <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">Core Web Vitals recommendations</a> and <a href="https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business" target="_blank" rel="noopener">FTC advertising clarity rules</a>, and document any authorized-dealer policy questions against the <a href="https://www.ftc.gov/advice-guidance/competition-guidance/guide-antitrust-laws/dealings-supply-chain/manufacturer-imposed-requirements" target="_blank" rel="noopener">FTC pricing requirements overview</a>.</p>
<h2>Handling Large Catalogs Over 5,000 Rows Cleanly</h2>
<p>Multi-warehouse distributors occasionally maintain 12,000 or 20,000 SKU-role-tier records across fasteners, apparel sizes, or seasonal cosmetics. Because every row check inside RolePriceBench executes instantaneously in browser memory, splitting an oversized workbook by product category—for instance, fasteners first, plumbing fittings second, electrical consumables third—keeps each audit run well under the 5,000-row ceiling while keeping every related SKU grouped inside its own category pass so role and tier comparisons remain completely accurate.</p>
<table>
<thead><tr><th>Catalog Size</th><th>Recommended Split Method</th><th>Audit Runs Needed</th><th>Important Rule</th></tr></thead>
<tbody>
<tr><td>Up to 20 rows</td><td>Single quick dry run (Free)</td><td>1 pass</td><td>Keep all 4 roles for each test SKU together</td></tr>
<tr><td>21 – 5,000 rows</td><td>Full single CSV upload (Pro)</td><td>1 pass</td><td>Review critical flags before medium MAP flags</td></tr>
<tr><td>5,001 – 15,000 rows</td><td>Split by SKU family / category</td><td>2 – 3 passes</td><td>Never split one SKU across two separate files</td></tr>
<tr><td>15,000+ rows</td><td>Split by brand or warehouse</td><td>4+ passes</td><td>Keep sanitized backups dated in ISO format</td></tr>
</tbody>
</table>
<h2>Practical Triage Order When You See 80+ Flagged Rows</h2>
<p>Opening a legacy spreadsheet and seeing eighty flagged rows can feel overwhelming at first, yet nearly 90 percent of anomalies collapse down to two or three systemic copy-paste causes. Work in strict severity order: eliminate <code>MISSING_FIELD</code> and ghost trailing rows first so clean rows align properly; fix <code>FORMULA_RISK</code> strings and download a clean sanitized CSV immediately; correct <code>BELOW_COGS</code> rows next by verifying case-pack versus unit costs; clear <code>DUPLICATE_ROLE_TIER</code> duplicates so only the latest row survives; and finish with horizontal <code>TIER_INVERSION</code>, vertical <code>ROLE_INVERSION</code>, and public <code>BELOW_MAP_FLOOR</code> checks.</p>
<h2>Post-Import Spot Check Before Announcing New Wholesale Rates</h2>
<p>Even after a spotless 0-issue audit and clean CSV export, verify five random SKUs inside your live store staging site before emailing resellers. Pick one high-margin consumable, one low-margin heavy item, one SKU carrying a strict MAP floor, one seasonal clearance SKU, and your top-selling wholesale bundle. Log in with test accounts across Retail, VIP, Wholesale, and Distributor, confirm exact cart totals across multiple quantities, and archive the clean exported CSV alongside a dated 90-day read-only brief link so your support team answers buyer pricing questions fast with zero confusion.</p>
<p><strong>Operational note:</strong> Local CSV auditing checks format hygiene, numerical monotonicity, and user-provided thresholds only. It does not guarantee complete immunity from ERP mapping issues or constitute formal security certification, accounting audit, or legal advice; always verify a small sample inside your store staging environment first.</p>
`,
  htmlZh: `
<p>改一个主力商品的四格价格只要三十秒，真正容易出大事的是批量导入那 4,200 行季节性批发价表。只要 Excel 下拉填充顺手错了一格，100 件的单价就悄悄高过了 25 件；一次旧表粘贴残留，就会留下两条重复的 <code>(HW-SS-BOLT100, wholesale, 1)</code> 记录互相覆盖；一旦某个字段开头混进了 <code>=CMD(...)</code> 之类的公式字符，销售同事打开表格时还会弹出安全警报。</p>
<p>在把价格文件上传进 <a href="https://woocommerce.com/products/role-based-pricing-for-woocommerce/" target="_blank" rel="noopener">Role Based Pricing</a>、<a href="https://woocommerce.com/products/tiered-pricing-table-for-woocommerce/" target="_blank" rel="noopener">Tiered Pricing Table</a> 或 <a href="https://woocommerce.com/products/wholesale-for-woocommerce/" target="_blank" rel="noopener">Wholesale Pricing</a> 之前，先在本地浏览器内存里花半秒钟扫完最多 5,000 行 CSV，全程不向云端上传任何机密成本表。</p>

<h2>推荐的六列标准 CSV 结构</h2>
<p>保持导出文件简洁规范，并严格符合 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 表格格式标准</a>。表头不区分大小写，包含逗号的带引号文本字段也能准确解析而不错列：</p>
<table>
<thead><tr><th>标准列名</th><th>数据类型</th><th>合法示例</th><th>本地检查内容</th></tr></thead>
<tbody>
<tr><td><code>sku</code></td><td>非空文本</td><td><code>HW-SS-BOLT100</code></td><td>必填，同时扫描开头是否混入公式触发符</td></tr>
<tr><td><code>role</code></td><td>规范角色代号</td><td><code>retail</code>、<code>vip</code>、<code>wholesale</code>、<code>distributor</code></td><td>自动映射为 0 至 3 四个角色优先级</td></tr>
<tr><td><code>min_qty</code></td><td>正整数</td><td><code>1</code>、<code>10</code>、<code>25</code>、<code>100</code></td><td>必须大于等于 1，同货号同角色不可重复</td></tr>
<tr><td><code>unit_price</code></td><td>正小数</td><td><code>35.00</code></td><td>对比成本、限价以及相邻数量与角色价格</td></tr>
<tr><td><code>unit_cogs</code></td><td>正小数</td><td><code>18.00</code></td><td>仅在本地核查毛利，绝不写入公开卡片</td></tr>
<tr><td><code>map_floor</code></td><td>小数（无则填 0）</td><td><code>38.00</code></td><td>用于检查零售与会员公开阶梯是否破价</td></tr>
</tbody>
</table>

<h2>七种自动行级风险标记全解</h2>
<p>在 RolePriceBench 工作台第 3 页签点击核查后，每一行都会收到精准的标记。建议按严重程度从高到低逐项清理，再导出安全 CSV 供商店导入：</p>
<table>
<thead><tr><th>风险标记</th><th>严重级别</th><th>触发条件</th><th>建议修正办法</th></tr></thead>
<tbody>
<tr><td><code>BELOW_COGS</code></td><td>严重</td><td><code>unit_price &lt; unit_cogs</code></td><td>调高单价，或检查是否错填整箱成本</td></tr>
<tr><td><code>FORMULA_RISK</code></td><td>严重</td><td>文本以 <code>= + - @ \t \r</code> 开头</td><td>点“导出安全 CSV”自动加前置单引号转义</td></tr>
<tr><td><code>MISSING_FIELD</code></td><td>严重</td><td>关键列留空或数量、价格非正数</td><td>补齐缺失值或删掉尾部空白行</td></tr>
<tr><td><code>DUPLICATE_ROLE_TIER</code></td><td>高</td><td>同一 <code>(sku, role, min_qty)</code> 重复出现</td><td>删除过期旧行，只保留最新有效定价</td></tr>
<tr><td><code>TIER_INVERSION</code></td><td>高</td><td>同一角色下更大数量的单价反而更高</td><td>按数量升序排列并修正填错的覆盖格</td></tr>
<tr><td><code>ROLE_INVERSION</code></td><td>高</td><td>同量下低等级角色比高等级角色更便宜</td><td>核对批发与会员价格是否同步调整</td></tr>
<tr><td><code>BELOW_MAP_FLOOR</code></td><td>中</td><td>零售或会员单价低于公开最低限价</td><td>上调公开档位至限价之上或暂停冲突活动</td></tr>
</tbody>
</table>

<h2>为什么导出安全 CSV 必须防公式注入</h2>
<p>批发价表常常在仓库管理员、销售代表、兼职助理与 ERP 导出之间来回传阅。正如 <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV 公式注入说明</a> 所警示的那样，以 <code>=</code>、<code>+</code>、<code>-</code>、<code>@</code>、制表符或回车开头的文本单元格，在桌面电子表格软件打开时可能被当作公式执行。</p>
<p>RolePriceBench 在执行“导出安全 CSV”时会自动给风险文本加上前置单引号（<code>'</code>），并在文件头写入 UTF-8 BOM（<code>\uFEFF</code>），保证中文角色名在 Excel 打开时不会乱码。同时程序会正确区分纯数字负数，避免把合理的负向调整数值误报成安全警告。</p>

<h2>表格软件导出时最容易踩的五个坑</h2>
<p>哪怕平时细心的运营，也常在导出 CSV 的那一秒踩进格式陷阱。每次上传新一季供应商价表前顺手核对这五项：</p>
<table>
<thead><tr><th>常见导出坑</th><th>CSV 里出现的症状</th><th>背后原因</th><th>快速修法</th></tr></thead>
<tbody>
<tr><td>单元格带货币符号</td><td>出现 <code>$35.00</code> 而非 <code>35.00</code></td><td>带格式文本直接导出成字符串</td><td>清除美元符号与千位逗号，只留纯数字</td></tr>
<tr><td>长编号变科学计数法</td><td>货号变成 <code>1.23E+11</code></td><td>表格软件自动把纯数字编号当数值</td><td>导入时明确把 SKU 列设为纯文本</td></tr>
<tr><td>角色名大小写混杂</td><td>同时出现 <code>Wholesale</code> 和 <code>wholesale</code></td><td>多人共同编辑同一张表格</td><td>上传前统一转为小写规范代号</td></tr>
<tr><td>文件末尾残留空行</td><td>上百行 <code>,,,,,</code> 报错提示缺字段</td><td>只清除了内容但没有整行删除</td><td>删除末尾无数据的空白行后再保存</td></tr>
<tr><td>整箱成本配单件售价</td><td><code>unit_cogs = 216</code> 配 <code>unit_price = 28</code></td><td>12 件整箱进价粘贴到单件成本列</td><td>确保成本与售价严格使用相同的包装单位</td></tr>
</tbody>
</table>

<h2>先试用再扩容的检查节奏</h2>
<p>免费版支持每次核查最多 <strong>20 行</strong>，完整开放全部七种风险检测规则，方便先用主力商品验证列名和格式是否顺畅。一次买断升级专业版（$19，叠加 <code>WELCOME25</code> 优惠码折后仅 $14.25）后，单次核查容量立刻提升到 <strong>5,000 行</strong>，同时开放安全转义 CSV 下载与 90 天只读脱敏简报分享功能。</p>
<table>
<thead><tr><th>日常检查阶段</th><th>常见行数规模</th><th>适用版本</th><th>预估耗时</th></tr></thead>
<tbody>
<tr><td>列名与表头试跑</td><td>8 – 20 行主力货号</td><td>免费版</td><td>约 1 分钟</td></tr>
<tr><td>单品类季度复核</td><td>200 – 1,000 行</td><td>专业版（$19 买断）</td><td>3 – 5 分钟</td></tr>
<tr><td>全店多角色年终大调价</td><td>1,000 – 5,000 行</td><td>专业版（$19 买断）</td><td>约 10 分钟（含修复）</td></tr>
<tr><td>发给销售团队复核汇总</td><td>仅脱敏角色总表</td><td>专业版 90 天简报</td><td>约 2 分钟</td></tr>
</tbody>
</table>

<h2>正式导入生产库前的收尾动作</h2>
<p>确认全部风险清零后，再快速对照 <a href="https://stripe.com/pricing" target="_blank" rel="noopener">公开收款手续费</a> 与 <a href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs" target="_blank" rel="noopener">中小企业成本规划参考</a> 检查大单利润缓冲；前台展示卡保持符合 <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">核心网页性能建议</a> 与 <a href="https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business" target="_blank" rel="noopener">清晰商业披露原则</a>；如涉及经销限价争议边界，可查阅 <a href="https://www.ftc.gov/advice-guidance/competition-guidance/guide-antitrust-laws/dealings-supply-chain/manufacturer-imposed-requirements" target="_blank" rel="noopener">FTC 供应商价格政策说明</a>。</p>
<h2>超过 5,000 行超大规模价表的分段检查法</h2>
<p>多仓库分销商偶尔会维护超过一万甚至两万行的多角色阶梯记录。遇到这种情况时，按商品大类拆分是最稳妥的做法——例如紧固件放第一份，水暖配件放第二份，电工耗材放第三份。只要保证同一个货号（SKU）的全部角色和全部起订量都留在同一份文件里，每次核查既能稳稳控制在 5,000 行上限以内，又不会漏掉任何跨角色或跨阶梯的对比检查：</p>
<table>
<thead><tr><th>价表总行数</th><th>推荐拆分方式</th><th>预计核查次数</th><th>必守规则</th></tr></thead>
<tbody>
<tr><td>20 行以内</td><td>直接试用试跑（免费版）</td><td>1 次</td><td>每个测试货号保留四个完整角色</td></tr>
<tr><td>21 – 5,000 行</td><td>单文件完整核查（专业版）</td><td>1 次</td><td>先处理严重亏损标记，再处理限价提醒</td></tr>
<tr><td>5,001 – 15,000 行</td><td>按商品大类或系列拆开</td><td>2 – 3 次</td><td>绝不把同一货号拆进两份不同文件</td></tr>
<tr><td>15,000 行以上</td><td>按品牌或发货仓库拆开</td><td>4 次以上</td><td>导出安全文件时按日期编号妥善留存</td></tr>
</tbody>
</table>
<h2>一次查出 80 多条异常时的清理顺序</h2>
<p>第一次把陈年旧表丢进来，看到七八十条红字提醒很容易发慌，但其实九成问题都源于两三处批量复制失误。照着这个顺序修效率最高：第一步先删干净文件末尾的空白幽灵行并补齐缺字段行；第二步导出安全 CSV 把公式风险字符彻底转义；第三步集中排查低于成本的格子，看看是不是混入了整箱进价；第四步清理重复的角色与起订量组合；最后再顺手修平数量倒挂、角色倒挂以及零售和会员的公开限价提醒。</p>
<h2>正式发通知给经销商前的五件商品抽检</h2>
<p>就算整份表格显示零错误零告警，也别急着立刻群发调价通知。在测试环境里随机挑五类代表货号走一遍真实下单：一款高毛利耗材、一款偏重低毛利配件、一款带严格公开限价的主力款、一款季末清仓款，以及一款卖得最好的批发组合。分别切换零售、会员、批发与总代测试账号确认实付金额分毫不差，再把审核通过的安全 CSV 与 90 天只读脱敏简报链接一起归档，以后客服和销售回答报价疑问时就能直接查到准确依据。</p>
<p><strong>使用边界说明：</strong>本地 CSV 核查仅校验格式规范、大小顺序与用户自设阈值，不构成安全认证、财务审计或法律意见；批量导入正式店铺前，请先在测试环境抽查小样本确认无误。</p>
`,
  faqsEn: [
    ['How many rows can RolePriceBench audit in one run?', 'The free plan audits up to 20 rows per pass, while the $19 one-time Pro unlock handles up to 5,000 rows locally inside browser memory.'],
    ['What does Export Safe CSV change?', 'It keeps every numeric column intact while prefixing a literal single quote before risky leading formula characters and prepending a UTF-8 BOM for clean Excel viewing.'],
    ['Are duplicate rows caught even if they appear far apart in the CSV?', 'Yes. The auditor groups rows by normalized SKU, role, and minimum quantity across the entire file, catching duplicates regardless of row order.'],
    ['Will negative numbers inside numeric columns trigger false formula alerts?', 'No. Pure negative decimals inside numeric columns are exempted from text-based formula injection flags so error counts stay accurate.'],
    ['Are column names case-sensitive?', 'No. Header names are normalized to lowercase during parsing so SKU, Role, and Unit_Price work identically to lowercase headers.'],
    ['Should I back up my existing store prices before importing?', 'Yes. Always export and archive your live store price table before bulk overwriting production rows, and verify a sample batch in staging first.'],
  ],
  faqsZh: [
    ['RolePriceBench 单次最多能核查多少行 CSV？', '免费版单次可查最多 20 行；$19 一次买断升级专业版后，单次可在浏览器本地内存中核查最多 5,000 行。'],
    ['“导出安全 CSV”会改动哪些内容？', '保留全部数字列原值，仅在可能触发公式执行的风险文本前添加单引号转义，并在文件头加入 UTF-8 BOM 防止 Excel 中文乱码。'],
    ['如果两行重复记录隔得很远，还能查出来吗？', '可以。工具会通读整份表格，按规范化后的货号、角色与起订量建立全局索引，不管隔多少行都能立刻揪出重复项。'],
    ['数字列里出现合法的负号会被误报成公式风险吗？', '不会。纯负小数在数值列中会自动豁免文本公式告警，保证风险统计准确不吵杂。'],
    ['表头列名必须全部小写吗？', '不必。解析时会自动统一转成小写，因此 SKU、Role、Unit_Price 与全小写表头都能顺畅识别。'],
    ['正式导入前需要先备份线上原价表吗？', '必须先备份。每次大批量覆盖线上价表前，先导出留存旧表并在测试站用少量商品试跑一遍最稳妥。'],
  ],
};
