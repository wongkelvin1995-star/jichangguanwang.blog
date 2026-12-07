export type CompareBrand = { slug: string; name: string; minMonthly: number | null; minYearly: number | null; plans: string[]; packs: string[]; protocols: string; support: string; sub: string; refund: string; payment: string; device: string; tests: string; verify: string };

export function compareRows(data: CompareBrand[], slugs: string[]) {
  const chosen = slugs.map((s) => data.find((d) => d.slug === s)).filter((d): d is CompareBrand => !!d).slice(0, 4);
  const row = (label: string, f: (d: CompareBrand) => string | string[]) => [label, ...chosen.map(f)];
  return {
    head: chosen.map((d) => d.name),
    rows: [
      row('最低月付', (d) => (d.minMonthly == null ? '—' : `¥${d.minMonthly}`)),
      row('最低年付小包', (d) => (d.minYearly == null ? '—' : `¥${d.minYearly}/年`)),
      row('周期套餐与流量', (d) => d.plans),
      row('年付包 / 流量包 / 定制', (d) => d.packs),
      row('支持协议', (d) => d.protocols),
      row('客服渠道与时间', (d) => d.support),
      row('订阅条件', (d) => d.sub),
      row('设备限制', (d) => d.device),
      row('退款说明', (d) => d.refund),
      row('支付方式', (d) => d.payment),
      row('资料核实', (d) => d.verify),
      row('本站测速记录', (d) => d.tests)
    ]
  };
}
