// 部署完成后手动执行：向 IndexNow 提交 sitemap 中的 URL。默认只预览，加 --send 才真正提交。
// 提交成功只表示接口已接收，不代表已收录，更不代表排名。
import { readFileSync } from 'node:fs';
import { SITE } from '../src/site.config.mjs';

if (!SITE.url || !SITE.indexNowKey) { console.error('请先设置 SITE_URL 与 INDEXNOW_KEY 并重新构建部署。'); process.exit(1); }
const urlList = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const body = { host: new URL(SITE.url).host, key: SITE.indexNowKey, keyLocation: `${SITE.url}/${SITE.indexNowKey}.txt`, urlList };
if (!process.argv.includes('--send')) { console.log(`预览：将提交 ${urlList.length} 个 URL 到 ${body.host}。确认已部署后运行 npm run indexnow -- --send`); process.exit(0); }
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log('IndexNow 响应状态：', res.status);
process.exit(res.ok ? 0 : 1);
