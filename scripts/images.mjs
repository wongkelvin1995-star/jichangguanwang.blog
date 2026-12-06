// 将公开发布的测速整理图压缩为 WebP。用法：node scripts/images.mjs <12月3日的MD目录> <11-10实测图目录>
import sharp from 'sharp';
import { join } from 'node:path';
const [mdDir, ownerDir] = process.argv.slice(2);
if (!mdDir || !ownerDir) throw new Error('需要两个源目录参数');
const sub = join(mdDir, '12月2日的节点测试图');
const list = [
  [join(sub, '06_灵动云_宽带节点实测图.png'), 'lingdongyun-latency-1129'],
  [join(sub, '01_暮光加速_宽带节点实测图.png'), 'twilight-latency'],
  [join(sub, '02_隐形人_宽带节点实测图.png'), 'invisible-latency'],
  [join(sub, '03_飞猫云_宽带节点实测图.png'), 'flycat-latency'],
  [join(sub, '04_梯子云_宽带节点实测图.png'), 'laddercloud-latency'],
  [join(sub, '05_FLYV_宽带节点实测图.png'), 'flyv-latency'],
  [join(ownerDir, '灵动云_实测报告_浅色版.png'), 'lingdongyun-bw-1110'],
  [join(ownerDir, '隐形人_香港节点_实测报告.png'), 'invisible-bw-1110'],
  [join(ownerDir, 'FlyV_新加坡节点_实测报告.png'), 'flyv-bw-1110'],
  [join(ownerDir, '浪网_香港节点_实测报告.png'), 'wavenet-bw-1110']
];
const sizes = {};
for (const [src, name] of list) {
  const info = await sharp(src).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/lab/${name}.webp`);
  sizes[name] = [info.width, info.height];
  console.log(name, info.width, info.height, Math.round(info.size / 1024) + 'KB');
}
const { writeFileSync } = await import('node:fs');
writeFileSync('src/data/image-sizes.json', JSON.stringify(sizes));
// 社交分享图
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#FAF9F5"/><rect x="80" y="90" width="1040" height="4" fill="#18232E"/><rect x="80" y="104" width="1040" height="1" fill="#18232E"/><text x="80" y="290" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="110" font-weight="700" fill="#18232E">机场官网</text><text x="82" y="370" font-family="Georgia, serif" font-size="40" fill="#9B3434">Airport Website Journal</text><text x="80" y="480" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="36" fill="#475569">官网来源核实 · 真假辨别 · 品牌资料研究</text><rect x="80" y="540" width="1040" height="1" fill="#18232E"/></svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/og.png');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="#18232E"/><text x="90" y="122" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="96" font-weight="700" fill="#FAF9F5">官</text></svg>`)).png().toFile('public/apple-touch-icon.png');
