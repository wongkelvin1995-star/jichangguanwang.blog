// 测速档案。数值只取自站长资料及其配图；资料中没有的字段写“资料未记录”。
import brands from './generated/brands.json';

export const NA = '资料未记录';
export type Row = string[];
export type SpeedTest = {
  id: string; slug: string; brand: string; type: '节点延迟' | '带宽实测' | '品牌带宽测试' | '连通性检测';
  sourceType: '站长提供' | '站长实测' | '品牌方提供';
  date: string; sortDate: string; time: string; tz: string; env: string; isp: string; client: string; node: string;
  latency: string; down: string; up: string; method: string; image?: { src: string; alt: string; note: string }; head?: Row; rows?: Row[]; extra?: string; limits: string;
};

const latencyLimit = '客户端节点延迟（ms），平均值只统计有读数的节点。延迟不等于下载速度，也不代表长期在线率；本站未独立复测。';
const img = (file: string, brand: string, what: string, note = '根据测试截图制作的整理图，并非原始截图；图中标注的 jichangjiedian.blog 为资料整理来源。图内“适合人群”等文字为原图内容，不代表本站结论。') =>
  ({ src: `/lab/${file}.webp`, alt: `${brand}${what}整理图`, note });
const head = ['地区', '节点 / 响应', '平均延迟', '范围'];

const nodeTests: SpeedTest[] = [
  { id: 'lingdongyun-latency-1129', slug: 'lingdongyun', brand: '灵动云', type: '节点延迟', sourceType: '站长提供', date: '2026-11-29', sortDate: '2026-11-29', time: '20:00–21:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: '灵动云官方客户端', node: '60 个节点，60 个响应', latency: '平均 41.8 ms（10–103 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试；去除重复截图、自动选择、故障转移和 DIRECT', image: img('lingdongyun-latency-1129', '灵动云', ' 2026-11-29 晚间节点延迟'), head, rows: [['新加坡', '10 / 10', '11.7 ms', '10–18'], ['香港', '20 / 20', '27.1 ms', '26–29'], ['台湾', '10 / 10', '36.6 ms', '34–39'], ['日本', '10 / 10', '48.8 ms', '46–52'], ['美国', '10 / 10', '99.5 ms', '96–103']], limits: latencyLimit },
  { id: 'twilight-latency', slug: 'twilight', brand: '暮光加速', type: '节点延迟', sourceType: '站长提供', date: '2026-11-30 至 12-02 之间', sortDate: '2026-11-30', time: '01:00–02:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: NA, node: '60 个节点，60 个响应', latency: '平均 71.8 ms（42–110 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试；辅助策略不计入', image: img('twilight-latency', '暮光加速', '凌晨节点延迟'), head, rows: [['日本', '10 / 10', '44.5 ms', '42–50'], ['台湾', '10 / 10', '61.2 ms', '59–63'], ['香港', '20 / 20', '70.8 ms', '68–87'], ['新加坡', '10 / 10', '80.4 ms', '77–85'], ['美国', '10 / 10', '103.1 ms', '97–110']], limits: latencyLimit + '测试处于凌晨低峰期。' },
  { id: 'invisible-latency', slug: 'invisible', brand: '隐形人', type: '节点延迟', sourceType: '站长提供', date: '2026-11-30 至 12-02 之间', sortDate: '2026-11-30', time: '07:00–08:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: NA, node: '60 个节点，57 个响应（日本04、日本05、新加坡08 超时）', latency: '平均 74.0 ms（53–114 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试，协议 VLESS', image: img('invisible-latency', '隐形人', '早间节点延迟'), head, rows: [['日本', '10 / 8', '54.1 ms', '53–55'], ['香港', '20 / 20', '66.0 ms', '65–68'], ['台湾', '10 / 10', '70.1 ms', '67–78'], ['新加坡', '10 / 9', '73.4 ms', '72–75'], ['美国', '10 / 10', '110.6 ms', '109–114']], limits: latencyLimit },
  { id: 'flycat-latency', slug: 'flycat', brand: '飞猫云', type: '节点延迟', sourceType: '站长提供', date: '2026-11-30 至 12-02 之间', sortDate: '2026-11-30', time: '11:00–12:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: NA, node: '测试套餐列表 19 个节点，18 个响应（日本高级-IEPL03 超时）', latency: '平均 73.1 ms（43–102 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试，协议 VLESS', image: img('flycat-latency', '飞猫云', '午间节点延迟'), head, rows: [['日本', '5 / 4', '44.0 ms', '43–46'], ['台湾', '3 / 3', '57.3 ms', '57–58'], ['香港', '1 / 1', '70.0 ms', '70'], ['新加坡', '5 / 5', '79.6 ms', '77–81'], ['美国', '5 / 5', '99.8 ms', '98–102']], limits: latencyLimit + '节点名称带 IEPL 字样不代表线路类型已核验。' },
  { id: 'laddercloud-latency', slug: 'laddercloud', brand: '梯子云', type: '节点延迟', sourceType: '站长提供', date: '2026-11-30 至 12-02 之间', sortDate: '2026-11-30', time: '14:00–15:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: NA, node: '可识别 49 个节点，48 个响应（日本01 超时；新加坡01、06 未展示）', latency: '平均 81.8 ms（57–207 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试', image: img('laddercloud-latency', '梯子云', '下午节点延迟'), head, rows: [['台湾', '10 / 10', '60.1 ms', '57–66'], ['新加坡', '8 / 8', '78.9 ms', '75–82'], ['香港', '20 / 20', '84.8 ms', '68–207'], ['美国', '10 / 10', '100.0 ms', '97–105'], ['日本', '1 / 0', '无读数', '超时']], limits: latencyLimit },
  { id: 'flyv-latency', slug: 'flyv', brand: '飞V', type: '节点延迟', sourceType: '站长提供', date: '2026-11-30 至 12-02 之间', sortDate: '2026-11-30', time: '17:00–18:00', tz: '北京时间 UTC+8', env: '中国测试（未记录具体地区）', isp: NA, client: NA, node: '60 个节点，59 个响应（美国04 超时）', latency: '平均 39.6 ms（9–104 ms）', down: '未测', up: '未测', method: '客户端节点延迟测试；辅助策略不计入', image: img('flyv-latency', '飞V', '傍晚节点延迟'), head, rows: [['新加坡', '10 / 10', '11.3 ms', '9–15'], ['香港', '20 / 20', '25.4 ms', '23–34'], ['台湾', '10 / 10', '35.3 ms', '31–38'], ['日本', '10 / 10', '46.8 ms', '45–52'], ['美国', '10 / 9', '99.7 ms', '97–104']], limits: latencyLimit }
];

const bwLimit = '单次测试，只代表当时节点、测速服务器与网络环境；本地运营商未记录。';
const ownerImg = (file: string, brand: string) => img(file, brand, ' 2026-11-10 带宽与连通性实测', '根据站长实测截图制作的整理图。图中出口网络信息为节点出口，不含读者或账户信息。');
const ownerTests: SpeedTest[] = [
  { id: 'lingdongyun-bw-1110', slug: 'lingdongyun', brand: '灵动云', type: '带宽实测', sourceType: '站长实测', date: '2026-11-10', sortDate: '2026-11-10', time: '10:54', tz: '北京时间 UTC+8', env: '出口：日本千叶县船桥市（Dodo K.K.，AS45691）', isp: NA, client: '客户端 V3.0.0，套餐“穿云”', node: '日本5', latency: '107.85 ms（抖动 121.6 ms）', down: '191.43 Mbps', up: '2.17 Mbps', method: 'IPCheck.ing（Cloudflare 测速），服务器 NRT 东京', image: ownerImg('lingdongyun-bw-1110', '灵动云'), extra: '满载延迟下载 108.7 ms / 上传 106.4 ms；IPCheck 评估：在线视频良好、在线游戏较差、视频会议差；23 项服务连通。', limits: bwLimit },
  { id: 'invisible-bw-1110', slug: 'invisible', brand: '隐形人', type: '带宽实测', sourceType: '站长实测', date: '2026-11-10', sortDate: '2026-11-10', time: '11:43', tz: '北京时间 UTC+8', env: '出口：香港中西区（Lshiy LLC，AS32167）', isp: NA, client: '客户端 V3.0.0（智能分流），套餐“白银纪元”', node: '香港03', latency: '138.45 ms（抖动 4.19 ms）', down: '516.73 Mbps', up: '336.76 Mbps', method: 'IPCheck.ing（Cloudflare 测速），服务器 HKG 香港', image: ownerImg('invisible-bw-1110', '隐形人'), extra: '满载延迟下载 154.9 ms / 上传 141.6 ms；评估：在线视频一般、在线游戏差、视频会议较差；YouTube 720p 丢帧 1/940。同次客户端节点延迟（见配图）：香港 20 个节点 66–73 ms；日本区最快为日本05（43 ms）；新加坡08 超时。', limits: bwLimit },
  { id: 'flyv-bw-1110', slug: 'flyv', brand: '飞V', type: '带宽实测', sourceType: '站长实测', date: '2026-11-10', sortDate: '2026-11-10', time: '12:09', tz: '北京时间 UTC+8', env: '出口：新加坡 South West（AS9664）', isp: NA, client: NA, node: '新加坡节点', latency: '23.9 ms（抖动 2.38 ms）', down: '900.07 Mbps', up: '529.03 Mbps', method: 'IPCheck.ing（Cloudflare 测速），服务器 SIN 新加坡', image: ownerImg('flyv-bw-1110', '飞V'), extra: '满载延迟下载 35.8 ms / 上传 0 ms（原记录如此）；评估：在线视频良好、在线游戏一般、视频会议良好；23 项服务连通。', limits: bwLimit },
  { id: 'wavenet-bw-1110', slug: 'wavenet', brand: '浪网', type: '带宽实测', sourceType: '站长实测', date: '2026-11-10', sortDate: '2026-11-10', time: '13:31', tz: '北京时间 UTC+8', env: '出口：香港中西区（Lshiy LLC，AS32167）', isp: NA, client: NA, node: '香港节点', latency: '112.75 ms（抖动 48.49 ms）', down: '218.92 Mbps', up: '3.47 Mbps', method: 'IPCheck.ing（Cloudflare 测速），服务器 HKG 香港', image: ownerImg('wavenet-bw-1110', '浪网'), extra: '满载延迟下载 79.4 ms / 上传 77.6 ms；评估：在线视频良好、在线游戏较差、视频会议较差；23 项服务连通。', limits: bwLimit },
  { id: 'lingdongyun-peak-1028', slug: 'lingdongyun', brand: '灵动云', type: '带宽实测', sourceType: '站长实测', date: '2026-10-28', sortDate: '2026-10-28', time: '21:26–21:45', tz: '北京时间（资料写“晚高峰”）', env: '晚高峰', isp: '中国联通', client: NA, node: '香港、新加坡、美国', latency: '64–101 ms（分节点见下表）', down: '7.07–13.2 Mbps', up: '9.06–18.7 Mbps', method: NA, head: ['节点', '下载 / 上传', '延迟', '抖动'], rows: [['香港', '10.8 / 16 Mbps', '84 ms', '6 ms'], ['新加坡', '13.2 / 18.7 Mbps', '64 ms', '18 ms'], ['美国', '7.07 / 9.06 Mbps', '101 ms', '23 ms']], extra: 'YouTube 香港 720p 播放顺畅；ChatGPT 香港、新加坡可用；Netflix 连接较慢。资料结论：适合网页、AI 与 720p 视频，不适合 1080p 以上或大文件下载。', limits: '没有配图与测试工具记录。' },
  { id: 'lingdongyun-conn-1130', slug: 'lingdongyun', brand: '灵动云', type: '连通性检测', sourceType: '品牌方提供', date: '2026-11-30', sortDate: '2026-11-30', time: '10:40', tz: '资料写 UTC+8', env: '新加坡出口', isp: NA, client: NA, node: '新加坡出口', latency: NA, down: NA, up: NA, method: '连通性检测', extra: '17/17 项服务可连通，包括 Google、YouTube、GitHub、Claude、ChatGPT、TikTok、Gemini 等。能连通不等于能使用付费功能。', limits: '品牌方提供，本站未复测。' }
];

const brandTests: SpeedTest[] = [];
for (const b of brands) {
  for (const t of b.tests) {
    if (t.label !== '品牌方提供测速') continue;
    const get = (k: string) => t.lines.find((l) => l.startsWith(k))?.split('：').slice(1).join('：').trim() ?? NA;
    const rows = t.lines.map((l) => l.trim().match(/^(.+?)（(.+?)）：平均速度中位数 (.+?)，TLS 延迟中位数 (.+)$/)).filter(Boolean).map((m) => [m![1], m![2], m![3], m![4]]);
    const [date, time] = t.when.split(' ');
    const abnormal = t.lines.find((l) => l.startsWith('异常节点'))?.trim();
    brandTests.push({ id: `${b.slug}-miaoko`, slug: b.slug, brand: b.nameZh!, type: '品牌带宽测试', sourceType: '品牌方提供', date, sortDate: date, time, tz: '资料未注明时区', env: get('测试线路'), isp: '中国联通（测试线路：珠海联通）', client: get('测试工具'), node: get('测试节点'), latency: 'TLS 延迟中位数见下表', down: '分地区速度中位数见下表', up: NA, method: 'MiaoKo 测速机器人，32 线程', head: ['地区', '节点数', '速度中位数', 'TLS 延迟中位数'], rows, extra: abnormal, limits: '品牌方提供，本批资料未附原图。测试线路带宽远高于家庭宽带，读数反映节点带宽上限，不代表日常速度。1 MB/s ＝ 8 Mbps。' });
  }
}

export const speedTests: SpeedTest[] = [...nodeTests, ...ownerTests, ...brandTests].sort((a, b) => b.sortDate.localeCompare(a.sortDate));
export const testsFor = (slug: string) => speedTests.filter((t) => t.slug === slug);
export const brandsWithTests = new Set(speedTests.map((t) => t.slug));
