// 构建后生成 robots.txt、sitemap.xml 与 IndexNow 密钥文件。域名未设置时不生成 sitemap。
import { readdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { SITE } from '../src/site.config.mjs';

export function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}
const dist = 'dist';
const pages = walk(dist).filter((f) => f.endsWith('index.html')).map((f) => {
  const rel = relative(dist, f).split(sep).join('/').replace(/index\.html$/, '');
  const html = readFileSync(f, 'utf8');
  return { path: '/' + rel, noindex: /name="robots" content="noindex/.test(html), mod: html.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/)?.[1] || SITE.dateModified };
}).filter((p) => !p.noindex).sort((a, b) => a.path.localeCompare(b.path));

for (const f of ['sitemap.xml']) if (existsSync(join(dist, f))) rmSync(join(dist, f));
let robots = 'User-agent: *\nAllow: /\n';
if (SITE.url) {
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((p) => `  <url><loc>${SITE.url}${p.path}</loc><lastmod>${p.mod}</lastmod></url>`), '</urlset>', ''].join('\n');
  writeFileSync(join(dist, 'sitemap.xml'), xml);
  robots += `\nSitemap: ${SITE.url}/sitemap.xml\n`;
  if (/^[A-Za-z0-9-]{8,128}$/.test(SITE.indexNowKey)) writeFileSync(join(dist, `${SITE.indexNowKey}.txt`), SITE.indexNowKey);
}
writeFileSync(join(dist, 'robots.txt'), robots);
console.log(SITE.url ? `sitemap: ${pages.length} urls (${SITE.url})` : `SITE_URL 未设置：跳过 sitemap / canonical / IndexNow（可索引页面 ${pages.length}）`);
