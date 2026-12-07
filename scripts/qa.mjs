// 全站静态检查：元数据、H1、链接、锚点、图片、推广链接属性、历史域名、敏感信息、字数与数量。
import { readFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { walk } from './postbuild.mjs';
import { SITE } from '../src/site.config.mjs';

const dist = 'dist';
const brands = JSON.parse(readFileSync('src/data/generated/brands.json', 'utf8'));
const files = walk(dist).filter((f) => f.endsWith('.html') && !f.includes(`${sep}pagefind${sep}`));
const pages = new Map(files.map((f) => {
  const rel = '/' + relative(dist, f).split(sep).join('/');
  return [rel.replace(/index\.html$/, ''), readFileSync(f, 'utf8')];
}));
const errors = []; const warns = [];
const titles = new Map(); const descs = new Map();
const oldHosts = ['downloadshare.breezenetttt.sbs', 'varnexa.ladderaff.com', 'sswdh.gcvipaff.com', 'kfccbb.xingdaomeng.com', 'mdlky.gsyaff.com', 'xdmaf01.xingdaomengaff.com', 'sk99.fei9sjf.xyz'];
const promoHosts = new Set(brands.map((b) => b.promoHost));
let internal = 0, external = new Set(), sponsored = 0;

for (const [path, html] of pages) {
  const noindex = html.includes('content="noindex');
  const t = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const d = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const h1 = (html.replace(/<script[\s\S]*?<\/script>/g, '').match(/<h1[\s>]/g) || []).length;
  if (!t) errors.push(`${path} 缺少 title`);
  if (!d) errors.push(`${path} 缺少 description`);
  if (h1 !== 1) errors.push(`${path} H1 数量 ${h1}`);
  if (!html.includes('<html lang="zh-CN"')) errors.push(`${path} 缺少 zh-CN`);
  if (!noindex) {
    if (titles.has(t)) errors.push(`title 重复：${path} / ${titles.get(t)}`); titles.set(t, path);
    if (descs.has(d)) errors.push(`description 重复：${path} / ${descs.get(d)}`); descs.set(d, path);
  }
  const canon = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (SITE.url && !noindex && canon !== SITE.url + path) errors.push(`${path} canonical 异常：${canon}`);
  if (!SITE.url && canon) errors.push(`${path} 未设域名却输出 canonical`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { errors.push(`${path} JSON-LD 无法解析`); } }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(m[0])) errors.push(`${path} 图片缺少 alt`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(ids).size !== ids.length) errors.push(`${path} 存在重复 id：${ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 3)}`);
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of body.matchAll(/<a\b([^>]*)>/g)) {
    const href = m[1].match(/href="([^"]*)"/)?.[1]; if (href === undefined) continue;
    if (href.startsWith('#')) { if (href.length > 1 && !ids.includes(decodeURIComponent(href.slice(1)))) errors.push(`${path} 页内锚点失效 ${href}`); continue; }
    if (href.startsWith('/')) {
      internal++;
      const [p, hash] = href.split('?')[0].split('#');
      if (pages.has(p)) { if (hash && !pages.get(p).includes(`id="${decodeURIComponent(hash)}"`)) errors.push(`${path} 锚点失效 ${href}`); }
      else if (!existsSync(join(dist, p)) || p.endsWith('/')) errors.push(`${path} 失效内链 ${href}`);
      continue;
    }
    if (/^https?:/.test(href)) {
      const host = new URL(href).hostname; external.add(host);
      if (oldHosts.includes(host)) errors.push(`${path} 历史/跳转域名被做成链接 ${host}`);
      if (promoHosts.has(host)) { sponsored++; if (!/rel="[^"]*sponsored[^"]*"/.test(m[1])) errors.push(`${path} 推广链接缺少 sponsored：${host}`); }
    }
  }
  if (/[\w.+-]+@(gmail|qq|163|outlook|hotmail)\.com/i.test(html)) errors.push(`${path} 疑似包含个人邮箱`);
  if (/\/api\/v\d\/client\/subscribe|[?&]token=[A-Za-z0-9]{16,}|(vless|vmess|trojan|ss):\/\/[A-Za-z0-9+/=-]{16,}/i.test(html)) errors.push(`${path} 疑似包含订阅链接或令牌`);
}

const articleDir = 'src/content/articles';
const articles = readdirSync(articleDir).filter((f) => f.endsWith('.md')).map((f) => {
  const [, , body] = readFileSync(join(articleDir, f), 'utf8').split(/^---\s*$/m);
  const text = body.replace(/\]\([^)]*\)/g, ']');
  const han = (text.match(/[一-鿿]/g) || []).length;
  const chars = (text.match(/[　-〿一-鿿＀-￯]/g) || []).length;
  const links = (body.match(/\]\(\//g) || []).length;
  if (han < 1000) warns.push(`${f} 汉字 ${han} < 1000`);
  if (links < 3) errors.push(`${f} 内链不足`);
  if (/\]\(https?:/.test(body) && /\]\(https?:\/\/(?!developer\.mozilla|publicsuffix|letsencrypt|www\.rfc-editor)/.test(body)) errors.push(`${f} 含未允许的外链`);
  return { f, han, chars, links, body };
});
// 段落级重复检查
const seen = new Map();
for (const a of articles) for (const p of a.body.split(/\n\s*\n/).map((s) => s.trim()).filter((s) => s.length > 60)) { if (seen.has(p) && seen.get(p) !== a.f) errors.push(`段落重复：${a.f} / ${seen.get(p)}`); seen.set(p, a.f); }

const faq = (pages.get('/faq/').match(/<details/g) || []).length;
if (articles.length !== 30) errors.push(`文章数 ${articles.length}`);
// 核实状态在所有页面一致
const vmap = new Map();
for (const [path, html] of pages) for (const m of html.matchAll(/data-v="([^"]+)"/g)) { const slug = m[1].split('|')[0]; if (vmap.has(slug) && vmap.get(slug).v !== m[1]) errors.push(`核实状态不一致：${slug} 在 ${path} 与 ${vmap.get(slug).path}`); if (!vmap.has(slug)) vmap.set(slug, { v: m[1], path }); }
if (vmap.size !== 20) errors.push(`核实标签覆盖品牌数 ${vmap.size}`);
// 导航
for (const [path, html] of pages) { const nav = html.match(/<nav class="wrap nav"[\s\S]*?<\/nav>/)?.[0] || ''; const order = ['官网目录', '真假辨别', '跑路机场名单', '地址变更', '品牌研究', '套餐比较', '测速档案', '核实工具', '研究文章', '常见问题', '关于本站']; let last = -1; for (const w of order) { const i = nav.indexOf('>' + w + '<'); if (i < 0 || i < last) { errors.push(`${path} 导航缺失或顺序错误：${w}`); break; } last = i; } }
// 风险专题
const risk = pages.get('/airport-risk-list/');
if (!risk) errors.push('缺少 /airport-risk-list/');
else {
  for (let i = 3; i <= 18; i++) if (!risk.includes(`id="m${i}"`)) errors.push(`风险专题缺少模块 m${i}`);
  if (!risk.includes('<title>跑路机场名单2027｜机场跑路查询与购买风险预警 - 机场官网</title>')) errors.push('风险专题 Title 不符');
  if (!/<h1[^>]*>跑路机场名单与机场购买风险预警<\/h1>/.test(risk)) errors.push('风险专题 H1 不符');
  if (SITE.url && !risk.includes(`rel="canonical" href="${SITE.url}/airport-risk-list/"`)) errors.push('风险专题 canonical 不符');
  const ld = [...risk.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
  for (const ty of ['CollectionPage', 'Article', 'BreadcrumbList', 'FAQPage']) if (SITE.url && !ld.includes('"' + ty + '"')) errors.push('风险专题缺少结构化数据 ' + ty);
  if ((risk.match(/<details/g) || []).length !== 12) errors.push('风险专题 FAQ 不是 12 条');
  if (/href="https?:\/\/[^"]*(?:aff|invite|\?code=)/.test(risk)) errors.push('风险专题含推广链接');
}
if (faq !== 40) errors.push(`FAQ 数 ${faq}`);
if (brands.some((b) => !pages.has(`/official-sites/${b.slug}/`))) errors.push('缺少品牌页');

const summary = {
  pages: pages.size, indexable: titles.size, brands: brands.length, articles: articles.length, faq,
  articleHan: [Math.min(...articles.map((a) => a.han)), Math.max(...articles.map((a) => a.han))],
  internalLinks: internal, sponsoredLinks: sponsored, externalHosts: external.size, siteUrl: SITE.url || '(未设置)', errors, warns,
  perArticle: articles.map(({ f, han, chars, links }) => ({ f, han, chars, links }))
};
writeFileSync('docs/qa-result.json', JSON.stringify(summary, null, 1));
console.log(JSON.stringify({ ...summary, perArticle: undefined }, null, 1));
process.exit(errors.length ? 1 : 0);
