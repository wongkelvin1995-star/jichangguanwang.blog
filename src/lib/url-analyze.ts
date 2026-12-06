// URL 结构分析：纯本地计算。只给风险提示，不判定真假。
import { parse } from 'tldts';

export type Known = { host: string; brand: string; kind: string };
export type Finding = { level: 'warn' | 'info'; text: string };
export type Analysis = { ok: false; error: string } | {
  ok: true; scheme: string; schemeAssumed: boolean; hostname: string; unicodeInput: string | null; registrable: string | null; publicSuffix: string | null; subdomain: string;
  port: string; path: string; matches: Known[]; findings: Finding[];
};

export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const skeleton = (s: string) => s.replace(/-/g, '').replace(/0/g, 'o').replace(/[1i]/g, 'l').replace(/rn/g, 'm').replace(/vv/g, 'w');
const opts = { allowPrivateDomains: true };

export function analyzeUrl(raw: string, known: Known[] = []): Analysis {
  const input = raw.trim();
  if (!input) return { ok: false, error: '请输入一个网址或域名。' };
  if (input.length > 2000) return { ok: false, error: '输入过长。' };
  if (/\s/.test(input)) return { ok: false, error: '网址中不应包含空格，请只粘贴一个地址。' };
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
  if (!hasScheme && /^(javascript|data|mailto|file|tel):/i.test(input)) return { ok: false, error: '这不是网页地址。' };
  let u: URL;
  try { u = new URL(hasScheme ? input : `https://${input}`); } catch { return { ok: false, error: '无法按网址解析，请检查拼写。' }; }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, error: `只分析 http / https 网址，当前协议为 ${u.protocol.replace(':', '')}。` };
  const hostname = u.hostname.replace(/\.$/, '');
  const info = parse(hostname, opts);
  const isIp = !!info.isIp || hostname.startsWith('[');
  if (!isIp && !hostname.includes('.')) return { ok: false, error: '主机名中没有点号，不像一个公开网站的域名。' };
  const findings: Finding[] = [];
  const warn = (text: string) => findings.push({ level: 'warn', text });
  const note = (text: string) => findings.push({ level: 'info', text });
  const authority = input.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[/?#]/)[0];
  const typedHost = authority.split('@').pop()!.replace(/:\d+$/, '');
  const unicodeInput = /[^\x00-\x7F]/.test(typedHost) ? typedHost : null;
  const registrable = isIp ? null : info.domain;
  const subdomain = isIp ? '' : info.subdomain || '';

  if (hasScheme && u.protocol === 'http:') warn('使用 http，传输内容未加密，不要在此输入账户或支付信息。');
  if (u.protocol === 'https:') note('HTTPS 只说明连接加密，不能证明网站属于哪个品牌。');
  if (!hasScheme) note('你没有输入协议，这里按 https 解析，实际访问时请核对。');
  if (u.username || u.password) warn('地址中含有“@”之前的用户信息段。浏览器实际访问的是 @ 后面的主机名，这种写法常被用来误导读者。');
  if (isIp) warn('直接使用 IP 地址而非域名，难以与任何品牌身份对应。');
  if (hostname.includes('xn--')) warn('主机名包含 Punycode（xn--），表示使用了非 ASCII 字符，可能存在形近字符。');
  if (unicodeInput) {
    const mixed = /[a-z]/i.test(unicodeInput) && /[Ͱ-ϿЀ-ӿ]/.test(unicodeInput);
    warn(mixed ? '输入的域名混用了拉丁字母与希腊或西里尔字母，属于高风险的形近写法。' : '输入的域名含非 ASCII 字符，请确认不是形近字符替换。');
  }
  if (u.port) warn(`使用了非默认端口 ${u.port}。`);
  if (subdomain.split('.').filter(Boolean).length >= 3) warn('子域名层级较多，请以注册域名部分判断归属。');
  if ((registrable?.split('.')[0].match(/-/g)?.length ?? 0) >= 2) note('注册域名中连字符较多，请逐字核对。');
  if (info.isPrivate) note('该地址位于公共托管或第三方平台后缀之下，任何用户都可能在此类平台创建子站。');
  if (/subscribe|token=|[?&](key|auth|sub)=/i.test(u.pathname + u.search)) warn('地址看起来可能是订阅链接或含有令牌。请勿把它分享给任何人或粘贴到陌生网站；本工具只在本机计算，不会发送。');
  if (/[?&#/](code|aff|invite|ref)=/i.test(u.search + u.hash)) note('地址带有邀请或推广参数。');

  const matches = known.filter((k) => k.host === hostname);
  if (registrable && !matches.length) {
    const label = registrable.split('.')[0];
    const seen = new Set<string>();
    for (const k of known) {
      const ki = parse(k.host, opts);
      if (!ki.domain || seen.has(ki.domain + k.brand)) continue;
      seen.add(ki.domain + k.brand);
      const kl = ki.domain.split('.')[0];
      if (ki.domain === registrable) { note(`注册域名与本站记录的 ${k.brand} 地址（${k.host}）相同，但完整主机名不同。`); continue; }
      if (`.${subdomain}.`.includes(`.${ki.domain}.`)) warn(`地址中嵌入了 ${k.brand} 记录的域名“${ki.domain}”，但实际注册域名是 ${registrable}。`);
      else if (kl === label) warn(`注册域名主体与 ${k.brand} 记录的 ${ki.domain} 相同，但后缀不同，可能属于不同注册人。`);
      else if (kl.length >= 5 && (distance(kl, label) <= (kl.length >= 9 ? 2 : 1) || skeleton(kl) === skeleton(label))) warn(`注册域名与 ${k.brand} 记录的 ${ki.domain} 非常相似但并不相同。`);
      else if (kl.length >= 5 && (subdomain.includes(kl) || label.includes(kl))) warn(`地址中嵌入了 ${k.brand} 相关字样“${kl}”，但注册域名是 ${registrable}。`);
    }
  }
  if (!matches.length) note('本站记录中没有这个完整主机名。没有记录不代表它是假的，只代表本站无法对照。');
  return { ok: true, scheme: u.protocol.replace(':', ''), schemeAssumed: !hasScheme, hostname, unicodeInput, registrable, publicSuffix: isIp ? null : info.publicSuffix, subdomain, port: u.port, path: u.pathname, matches, findings };
}
