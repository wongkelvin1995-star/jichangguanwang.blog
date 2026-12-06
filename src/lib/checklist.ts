export type Item = { id: string; q: string; why: string; weight: 'high' | 'normal' };
export const items: Item[] = [
  { id: 'source', q: '这个网址能追溯到我以前确认过的品牌渠道或账户内公告', why: '来源链条是最主要的依据', weight: 'high' },
  { id: 'second', q: '在另一个独立渠道里查到了同样的地址', why: '单一来源容易出错或被冒用', weight: 'normal' },
  { id: 'domain', q: '我逐字核对过地址栏中的注册域名', why: '子域名和形近字符容易误导', weight: 'high' },
  { id: 'redirect', q: '打开后没有跳到我不认识的另一个域名，或跳转终点已另行确认', why: '跳转终点需要重新核对', weight: 'normal' },
  { id: 'type', q: '我清楚这是官网、推广入口还是第三方页面', why: '链接性质影响你把信息交给谁', weight: 'normal' },
  { id: 'secret', q: '页面和客服没有索要邮箱密码、验证码或订阅链接', why: '这些属于账户凭证', weight: 'high' },
  { id: 'pay', q: '付款走结算流程，没有要求向个人账户转账', why: '私下转账无法与订单对应', weight: 'high' },
  { id: 'price', q: '价格与可对照的资料大体一致，没有异常低价和倒计时催促', why: '异常优惠是常见诱导手法', weight: 'normal' },
  { id: 'refund', q: '我看过退款条款或拿到客服书面答复', why: '付款后再争取会更困难', weight: 'normal' },
  { id: 'password', q: '我准备为这个站点使用独立密码', why: '降低一处泄露波及其他账户', weight: 'normal' }
];
export type Answer = 'yes' | 'no' | 'unsure' | undefined;
export function assess(answers: Record<string, Answer>) {
  const open = items.filter((i) => answers[i.id] !== 'yes');
  const answered = items.filter((i) => answers[i.id]).length;
  const highNo = open.filter((i) => i.weight === 'high' && answers[i.id] === 'no');
  let summary: string;
  if (answered < items.length) summary = `还有 ${items.length - answered} 项未回答。未回答的项目按未确认处理。`;
  else if (highNo.length) summary = '有关键项目回答为“否”。建议停止输入账户和支付信息，先把这些问题查清。';
  else if (open.length) summary = '仍有未确认项目。建议暂缓付款，逐项补充依据。';
  else summary = '清单项目均回答为“是”。这只说明没有发现清单内的问题，不能证明该网站就是官网。';
  return { summary, open, highNo, answered };
}
