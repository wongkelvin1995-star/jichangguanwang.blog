// 由资料与构建结果生成数据型文档（需先 npm run build && npm run qa）。
import { readFileSync, writeFileSync } from 'node:fs';
import { groups } from './keywords.mjs';

const brands = JSON.parse(readFileSync('src/data/generated/brands.json', 'utf8'));
const officialMap = Object.fromEntries([...readFileSync('src/data/official.ts', 'utf8').matchAll(/^\s+(\w+): '([^']+)'/gm)].map((m) => [m[1], m[2]]));
for (const b of brands) { b.officialHost = officialMap[b.slug] || b.officialHost; b.officialUrl = b.officialHost ? `https://${b.officialHost}/` : null; }
const qa = JSON.parse(readFileSync('docs/qa-result.json', 'utf8'));
const access = JSON.parse(readFileSync('data/access-checks/2026-12-07.json', 'utf8').replace(/^\uFEFF/, ''));
const w = (name, lines) => writeFileSync(`docs/${name}`, lines.join('\n') + '\n');
const cell = (s) => String(s ?? '—').replace(/\|/g, '｜');
const row = (...c) => `| ${c.map(cell).join(' | ')} |`;
const head = (...c) => [row(...c), `|${c.map(() => '---').join('|')}|`];

// 关键词映射
const meta = (url) => {
  const html = readFileSync(`dist${url}index.html`, 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  return { title: strip(html.match(/<title>([^<]*)/)[1]), h1: strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]) };
};
const seen = new Map(); const kw = []; let n = 0; const problems = [];
const sister = /clash|ssr|shadowsocksr|导航网址|节点推荐|网络故障/i;
for (const g of groups) {
  const start = n + 1;
  for (const [url, intent, list] of g.items) for (const k of list.split('|')) {
    n++;
    const m = meta(url);
    const dup = seen.get(k.toLowerCase()); seen.set(k.toLowerCase(), n);
    const primary = !kw.some((x) => x.url === url);
    const shared = dup && g.range[0] >= 201;
    const conflict = shared ? `与 ${dup} 同词，沿用原映射页面，本专题页面以不同措辞覆盖` : dup ? `与 ${dup} 重复` : /^机场官网(打不开|失效)$/.test(k) ? '邻近页面：/website-unreachable/ 与“官网打不开怎么办”文章；本页聚焦“是不是跑路”的判别，意图不同' : sister.test(k) ? '触及姊妹站主题，需复核' : primary ? '无冲突（本组页面首个词）' : '同义/长尾词，合并到同一页面';
    if ((dup && !shared) || sister.test(k)) problems.push(`${n} ${k}：${conflict}`);
    kw.push({ n, k, intent, url, ...m, conflict, group: g.name });
  }
  if (start !== g.range[0] || n !== g.range[1]) problems.push(`分组“${g.name}”编号应为 ${g.range.join('–')}，实际 ${start}–${n}`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
w('seo-keyword-map.md', ['# SEO 候选关键词映射（200）', '', '- 唯一主攻词：机场官网（首页）。第二：机场官网入口（/official-sites/）。第三：机场官网真假辨别（/verification/）。',
  '- 本表是候选词与意图映射，**没有任何 Bing 搜索量或排名数据**；上线后以 Bing Webmaster Tools 实际数据修订。', '- 同义词合并到同一页面，不为单个词生成页面。状态“已发布”指目标页面已在本次构建中生成，不代表已收录。',
  `- 目标页面数：${new Set(kw.map((x) => x.url)).size}。首页标题同时包含“入口”“真假辨别”，细分意图由对应栏目页承接，上线后观察是否出现自我竞争。`, '',
  ...groups.flatMap((g) => [`## ${String(g.range[0]).padStart(3, '0')}–${String(g.range[1]).padStart(3, '0')} ${g.name}`, '', ...head('编号', '关键词', '意图', '目标 URL', 'Title', 'H1', '内容状态', '冲突检查'),
    ...kw.filter((x) => x.group === g.name).map((x) => row(String(x.n).padStart(3, '0'), x.k, x.intent, x.url, x.title, x.h1, '已发布', x.conflict)), ''])]);

// 机场 MD 校验
const missing = (b) => [!b.officialUrl && '官网地址', !b.nameEn && '英文名', '授权 Logo', '备用域名', !b.founded && '成立时间', !b.supportChannel && '客服渠道', !b.refund && '退款说明', !b.payment && '支付方式', !b.platforms && '支持系统清单', b.tests.every((t) => t.label === '资料状态') && '测速记录', !b.couponCode && '优惠码'].filter(Boolean);
w('airport-md-validation.md', ['# 机场 MD 读取与校验', '', '## 读取范围', '', '- 目录：`C:\\Users\\USERR\\Desktop\\12月3日的MD`（原件只读），副本在 `data/source/airports/`。',
  `- 品牌 MD：${brands.length} 个；通用文件 3 个（00_总目录、00_宽带节点实测总览、00_官网客户端说明）。合计 23 个，全部读取。`,
  '- 子目录“新建文件夹”内的 23 个 MD 与根目录哈希一致；“12月2日的节点测试图/05_大佬云.md”是较旧版本（节点地区写 6 个、含韩国），以根目录版本为准。同目录的节点指南与 19 家合集为旧版汇总，未作为数据源。',
  '- 旧目录（MD AND SEO、更改后的 MD）仅用于对照推广入口域名的版本差异和读取 11-10 实测配图，价格未取自旧版。', '', '## 解析结果', '', ...head('编号', '品牌', '套餐数', '最低月付', '协议', '缺失字段（待补充清单）'),
  ...brands.map((b) => row(b.id, b.nameZh, b.plans.length, `¥${b.minMonthly}`, b.protocols.join('、'), missing(b).join('、'))), '',
  '价格、流量与推广链接由脚本逐条回查原文（见 `tests/tools.test.mjs` 末项）。顺序沿用资料编号。', '',
  '## 需要站长确认的资料问题', '',
  '1. 官网地址原资料只有飞V 一家写明；其余 19 家由站长于 2026-12-07 补充确认（见 src/data/official.ts），原 MD 的“官网”字段尚未补写。', '2. Sogo云：简介写“只能使用自研官方客户端”，设备部分写可联系客服获取订阅用于第三方客户端。',
  '3. 灵动云：简介写订阅申请面向“符合条件的高流量套餐”，设备部分未写套餐限制。', '4. 大佬云：“永久官网”原文未写域名，站长 2026-12-07 确认为 dalaoyungw.com；新旧两版节点地区不一致（是否含韩国）。',
  '5. 飞猫云：写 63 个节点，地区节点数明细与地区列表无法对应；资料缺客服渠道、退款、支付方式。', '6. 唯兔云、U1S1：品牌测试中的节点构成与现行节点地区不一致。',
  '7. 微风网络“最大优势”仍引用“34 家中并列第 1”。', '8. 旧版《差异报告》记有唯兔云“首屏写正常运营、公告写节点全部不可用”（无日期）。本站未发布该说法，请确认其当前运营状态。',
  '9. 00_官网客户端说明（2026-11-06 暂停订阅通知）与 12 月版品牌资料的订阅口径不同；请确认该通知现在是否仍有效、由哪家发布。',
  '10. 梯子云旧版资料提到 `tizi-yun.com`（第三方抓取的面板配置，未核实），未发布；如为官网请提供依据。']);

// 官网核实
const acc = (h) => { const r = access.results.find((x) => x.host === h); if (!r) return '未检查'; if (!r.ok) return `失败（${r.error}）`; return `${r.chain.map((c) => c.status).join('→')} ${new URL(r.finalUrl).hostname}「${r.title}」`; };
w('official-website-verification.md', ['# 官网来源核实记录', '', `检查时间：${access.checkedAt}（本站所在网络环境；只请求根路径，不带邀请参数）。`, '',
  `- 官网已核实：${brands.filter((b) => b.officialUrl).length}（依据：站长 2026-12-07 确认；本站未取得可公开引用的品牌公告）`, `- 品牌资料提供：0`, `- 官网待核实：${brands.filter((b) => !b.officialUrl).length}`, '',
  ...head('品牌', '原始入口来源', '品牌声称官网', '实际访问域名', '最终跳转/结果', '身份依据', '核实日期', '方法', '状态'),
  ...brands.map((b) => { const h = b.officialHost || b.promoHost; return row(b.nameZh, `站长资料 ${b.file}；官网由站长 2026-12-07 确认`, b.officialHost || '未提供', h, acc(h), b.officialUrl ? '站长确认（无公开公告）' : '无', '2026-12-07', '站长确认+根路径访问', b.officialUrl ? '官网已核实' : '待核实'); }),
  '', '## 推广入口访问记录', '', ...head('品牌', '推广入口域名', '结果'), ...brands.map((b) => row(b.nameZh, b.promoHost, acc(b.promoHost))),
  '', '## 升级状态所需材料', '', '当前依据为站长确认。取得可公开引用的品牌公告后，在 `src/data/official.ts` 旁补充公告出处与日期，并在品牌页展示为更强依据。']);

w('content-inventory.md', ['# 内容清单', '', `- 构建页面：${qa.pages}（可索引 ${qa.indexable}）`, `- 品牌研究页：${qa.brands}`, `- 原创文章：${qa.articles}（正文汉字 ${qa.articleHan.join('–')}，不含标点）`, `- FAQ：${qa.faq}（8 组 × 5）`, '- 辅助工具：4（品牌查询器、URL 分析器、来源检查清单、套餐比较器）', '- 关键词：200', '', '## 文章', '', ...head('文件', '汉字数', '含标点字符', '站内链接'), ...qa.perArticle.map((a) => row(a.f, a.han, a.chars, a.links))]);
console.log('docs generated; keywords', n);

// 待提交 Bing / IndexNow 的新增 URL（部署并确认可访问后提交）
{
  const site = 'https://jichangguanwang.blog';
  const added = ['/airport-risk-list/', ...['runaway-warning-signs', 'verify-official-site-domain-to-brand', 'unreachable-vs-shutdown-signals', 'monthly-vs-yearly-plan-risk', 'after-airport-shutdown-steps', 'why-defunct-airports-still-in-search'].map((s) => `/articles/${s}/`)];
  const changed = ['/', '/official-sites/', '/verification/', '/domain-history/', '/brand-research/', '/compare/', '/lab/', '/tools/', '/faq/', '/articles/', '/security/', '/disclosure/', '/about/verification-method/', '/updates/'];
  writeFileSync('docs/new-urls-for-bing.md', ['# 待提交 URL 清单（Bing Webmaster Tools / IndexNow）', '', '**尚未提交。** 需要在部署完成并确认线上可访问后，由站长授权再提交。', '', '## 新增 URL（优先提交）', '', ...added.map((u) => `- ${site}${u}`), '', '## 内容有更新的已有 URL（可选，用于重新抓取）', '', ...changed.map((u) => `- ${site}${u}`), '', '## 方式', '', '- Bing Webmaster Tools：“URL 提交”逐条提交，或提交 sitemap：' + site + '/sitemap.xml', '- IndexNow：部署后运行 `npm run indexnow` 预览，确认后 `npm run indexnow -- --send`', '- 提交只代表接口收到，不代表收录或排名。'].join('\n') + '\n');
}

// 资料核实报告：从构建产物中的核实面板提取，与页面同源
{
  const strip = (s) => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  const labels = []; const matrix = [];
  for (const b of brands) {
    const html = readFileSync(`dist/official-sites/${b.slug}/index.html`, 'utf8');
    const sec = html.match(/<section class="vpanel"[\s\S]*?<\/section>/)[0];
    const rows = [...sec.matchAll(/<tr><th scope="row">([^<]+)<\/th><td class="n">([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)].map((r) => ({ label: r[1], cls: (r[2].match(/vb-(\w+)/) || [])[1], text: strip(r[2]), basis: strip(r[3]) }));
    if (!labels.length) labels.push(...rows.map((r) => r.label));
    matrix.push({ b, rows });
  }
  const sym = (c) => (c === 'pending' ? '待核实' : c === 'stale' ? '待更新' : '已核实');
  const tally = labels.map((l, i) => { const c = { 已核实: 0, 待更新: 0, 待核实: 0 }; matrix.forEach((x) => { c[sym(x.rows[i].cls)]++; }); return [l, c]; });
  const lines = ['# 资料核实报告（2026-12-07）', '', '核实状态由证据计算或逐项判断得出，与网站页面同源（src/data/verification.ts）。核实日期是实际核对日期。依据类型：站长确认、官网页面读取比对（data/access-checks/official-content-2026-12-07.json）、站长提供/实测的测速记录、站长资料算术复核。本站没有对订阅导入、优惠码结算效果、支付流程、客服账号做过实测。', '', '## 一、各项目汇总（20 个品牌）', '', ...head('核实项目', '已核实', '待更新', '待核实'), ...tally.map(([l, c]) => row(l, c['已核实'], c['待更新'], c['待核实'])), '', '## 二、品牌 × 项目矩阵', '', '✔ 已核实 ｜ ◐ 待更新（部分不符、已过期或只对上一部分）｜ · 待核实（暂无独立依据）', '', ...head('品牌', ...labels), ...matrix.map((x) => row(x.b.nameZh, ...x.rows.map((r) => ({ 已核实: '✔', 待更新: '◐', 待核实: '·' })[sym(r.cls)]))), '', '## 三、逐项依据与待补充', ''];
  for (const x of matrix) { lines.push(`### ${x.b.nameZh}`, '', ...head('项目', '状态', '依据'), ...x.rows.map((r) => row(r.label, r.text, r.basis)), ''); }
  lines.push('## 四、需要站长补充才能升级状态的资料', '', '1. **价格**：官网页面读不到价格文本的品牌（如微风网络、隐形人、梯子云、Firefly、唯兔云、灵猫、Sogo云），请提供结算页或套餐页截图；折扣算术与资料不符的（飞猫云宇宙版年付 ¥1360 按 8 折应约 ¥1440；唯兔云专业版年付 ¥547.9、节假日限时年付 ¥149.9），请确认正确价格。', '2. **运营依据**：13 个品牌（微风、大佬云、无忧、Firefly、唯兔云、灵猫、全球云、跨界、闪跃、Sogo云、星岛梦、光速云、U1S1）的“正常运营”依据是站长 2026-12-07 的确认，没有 45 天内的测速记录；补充测速后依据可升级。', '3. **订阅兼容性与优惠码结算效果**：本站未实测，需要站长提供导入测试或结算页截图。', '4. **支付与客服**：资料与官网页面不一致的品牌（无忧、星岛梦、大佬云的支付；灵动云、闪跃、全球云、光速云的客服渠道），请确认当前口径。', '5. **公告依据**：当前官网“已核实”的依据只有站长确认，若有品牌公告页或社群公告链接，请提供以便升级依据类型。', '', '## 五、本次资料更新记录', '', '- 2026-12-07：新增 14 项核实数据源；读取 20 个官网页面做价格、流量、协议、客户端、支付、客服、优惠码比对；官网状态更名为“官网已核实”；新增“跑路机场名单”专题与 6 篇文章。', '- 2026-12-07：大佬云“永久官网”经站长确认为 dalaoyungw.com。', '- 2026-12-05：首次发布。');
  writeFileSync('docs/data-verification-report.md', lines.join('\n') + '\n');
}
