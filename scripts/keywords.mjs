// 200 个候选关键词与目标 URL。格式：每组 [目标URL, 搜索意图, 关键词(用 | 分隔)]。不含任何搜索量或排名数据。
const A = (s) => `/articles/${s}/`;
export const groups = [
  { range: [1, 40], name: '机场官网核心关键词', items: [
    ['/', '导航与认知', '机场官网|机场官网指南|机场官网研究|机场官网博客|找机场官网|真正的机场官网|机场官网怎么找|机场官网认识'],
    [A('what-is-airport-official-site'), '信息', '什么是机场官网|机场官网是什么意思|机场官网的定义|机场官网新手指南|机场官网和航空机场区别'],
    [A('what-official-site-provides'), '信息', '机场官网有什么功能|机场官网能做什么|机场官网服务内容|机场官网用户中心|机场官网客户端下载'],
    ['/official-sites/', '导航', '机场官方网站|机场品牌官方网站|机场官方网站目录|机场官网目录|机场官网列表|机场官网收录|机场官网查询网站|机场官网汇总|机场官网一览'],
    [A('official-site-vs-recommendation-blog'), '对比', '机场官网和推荐博客区别|机场测评网站是官网吗|机场博客和官网区别|机场推荐站是不是官方'],
    [A('official-site-vs-nav-site'), '对比', '机场官网和导航网站区别|机场导航站是官网吗|机场链接合集是否官方|第三方机场网站和官网'],
    [A('read-brand-from-official-info'), '信息', '机场官网资料怎么看|通过官网了解机场品牌|机场品牌介绍怎么读|机场官网信息解读|机场服务条款在官网哪里']
  ] },
  { range: [41, 70], name: '机场官网入口与地址查询', items: [
    ['/official-sites/', '导航', '机场官网入口|机场官网地址|机场官网网址|机场官网大全|机场官网入口大全|机场官网网址大全|机场官网地址查询|机场官网入口查询|机场官方网址|机场官方入口|机场官网链接|机场官网登录入口'],
    ['/tools/brand-lookup/', '工具', '机场官网查询器|机场品牌官网查询|按名称查机场官网|机场域名查询品牌|机场官网信息匹配|机场官网查询工具'],
    [A('referral-link-vs-official'), '对比', '机场注册链接是官网吗|机场推广链接和官网区别|机场邀请链接是什么|机场线路检测页是什么|机场注册入口和官网|机场官网邀请码链接'],
    ['/domain-history/', '信息', '机场官网最新地址|机场官网地址记录|机场入口域名记录|机场官网跳转地址|机场官网地址历史|机场网址变动查询']
  ] },
  { range: [71, 100], name: '真假官网及安全辨别', items: [
    ['/verification/', '信息', '机场官网真假辨别|机场官网怎么辨别真假|机场官网真假查询|假机场官网识别|机场官网核实|机场官网验证方法|机场网站是不是正规入口'],
    [A('how-to-identify-real-official-site'), '操作', '如何辨别机场官方网站|怎么确认机场官网|机场正版官网判断|机场官网鉴别步骤'],
    [A('search-ranking-not-official'), '信息', '搜索第一是机场官网吗|必应搜到的机场官网可靠吗|机场官网广告位辨别'],
    [A('fake-site-risk-signals'), '信息', '机场仿冒网站特征|机场钓鱼网站风险信号|假冒机场网站套路|机场网站可疑表现'],
    [A('https-not-enough'), '信息', 'HTTPS机场网站安全吗|有小锁就是机场官网吗|机场网站证书说明什么'],
    [A('lookalike-domains'), '操作', '机场相似域名识别|机场仿冒域名怎么看|子域名伪装识别'],
    ['/tools/url-analyzer/', '工具', '机场网址结构分析|检查机场链接是否可疑|注册域名解析工具'],
    ['/tools/source-checklist/', '工具', '机场官网检查清单|机场官网来源核对表|机场网站付款前检查']
  ] },
  { range: [101, 130], name: '机场品牌官网关键词', items: [
    ['/official-sites/lingdongyun/', '品牌导航', '灵动云官网|灵动云官网入口'], ['/official-sites/twilight/', '品牌导航', '暮光加速官网|Twilight机场官网'],
    ['/official-sites/breezenet/', '品牌导航', '微风网络官网|Breezenet官网'], ['/official-sites/flycat/', '品牌导航', '飞猫云官网|飞猫云官网入口'],
    ['/official-sites/dalaoyun/', '品牌导航', '大佬云官网|大佬云永久官网'], ['/official-sites/invisible/', '品牌导航', '隐形人机场官网|隐形人官网入口'],
    ['/official-sites/laddercloud/', '品牌导航', '梯子云官网|LadderCloud官网'], ['/official-sites/flyv/', '品牌导航', '飞V官网|FlyV官网入口'],
    ['/official-sites/wavenet/', '品牌导航', '浪网官网|WaveNet机场官网'], ['/official-sites/worryfree/', '品牌导航', '无忧连接官网|无忧机场官网'],
    ['/official-sites/firefly/', '品牌导航', 'Firefly机场官网'], ['/official-sites/onlyrabbit/', '品牌导航', '唯兔云官网'],
    ['/official-sites/civet/', '品牌导航', '灵猫网络官网'], ['/official-sites/quanqiuyun/', '品牌导航', '全球云机场官网'],
    ['/official-sites/kuajie/', '品牌导航', '跨界云官网'], ['/official-sites/flashleap/', '品牌导航', '闪跃机场官网'],
    ['/official-sites/sogocloud/', '品牌导航', 'Sogo云官网'], ['/official-sites/stardream/', '品牌导航', '星岛梦官网'],
    ['/official-sites/lightspeed/', '品牌导航', '光速云官网'], ['/official-sites/u1s1/', '品牌导航', 'U1S1机场官网']
  ] },
  { range: [131, 150], name: '官网变更、备用地址及访问问题', items: [
    [A('why-domains-change'), '信息', '机场官网为什么换域名|机场换网址原因|机场官网域名更换'],
    [A('verify-new-address'), '操作', '机场官网新地址核实|机场新网址怎么确认|收到机场新域名怎么办'],
    ['/backup-domains/', '信息', '机场官网备用网址|机场备用域名|机场备用地址资料'],
    [A('judge-backup-url'), '操作', '机场备用网址可信吗|机场备用链接怎么判断|机场永久地址发布页可信吗'],
    ['/website-unreachable/', '问题解决', '机场官网无法访问|机场官网进不去|机场官网访问问题'],
    [A('official-site-wont-open'), '问题解决', '机场官网打不开怎么办|机场登录页打不开|机场网页加载失败'],
    [A('unreachable-not-shutdown'), '信息', '机场官网打不开是跑路吗|机场停运判断']
  ] },
  { range: [151, 170], name: '官网注册、购买及客服知识', items: [
    ['/registration-guide/', '操作', '机场官网注册购买指南|机场官网购买流程|机场套餐下单指南'],
    [A('before-registering'), '操作', '机场官网注册注意事项|机场注册前要看什么|机场账号注册安全'],
    [A('check-policy-before-buying'), '操作', '机场套餐退款政策|机场购买前核实政策|机场优惠码使用限制'],
    [A('verify-support-channel'), '操作', '机场官方客服怎么确认|机场Telegram客服真假|机场工单客服'],
    [A('protect-subscription-link'), '信息', '机场订阅链接泄露风险|订阅链接能给别人吗'],
    [A('after-visiting-suspicious-site'), '问题解决', '误入假机场网站怎么办|机场账户被盗补救'],
    ['/security/', '信息', '机场账户安全|机场支付安全|机场购买安全指南', ],
    ['/privacy/', '信息', '机场官网博客隐私政策']
  ] },
  { range: [171, 190], name: '品牌研究、套餐及测速资料', items: [
    ['/brand-research/', '研究', '机场品牌研究|机场品牌资料档案|机场品牌限制与缺点'],
    ['/compare/', '对比工具', '机场套餐价格比较|机场官网价格对比|机场流量套餐对照|机场品牌资料比较器'],
    [A('compare-package-prices'), '操作', '怎么比较机场套餐价格|机场年付月付哪个划算|机场不限时流量包怎么算'],
    ['/lab/', '研究', '机场真实测速档案|机场节点延迟记录|机场带宽实测资料|机场测速来源说明'],
    [A('speedtest-not-identity'), '信息', '机场测速能证明官网吗|节点测速与官网身份'],
    ['/about/speedtest-policy/', '信息', '机场测速资料标准'],
    ['/about/verification-method/', '信息', '机场官网核实标准|机场品牌身份核实方法'],
    ['/disclosure/', '信息', '机场博客推广披露']
  ] },
  { range: [191, 200], name: '年度官网更新及常见问题', items: [
    [A('2026-research-report'), '研究', '2026机场官网研究报告|2026机场官网|2026机场官网入口资料'],
    ['/updates/', '信息', '机场官网更新记录|2026机场资料更新'],
    ['/faq/', '问答', '机场官网常见问题|机场官网FAQ|机场官网打开跳转正常吗'],
    ['/about/annual-update/', '信息', '机场官网年度更新说明'],
    ['/about/', '导航', '关于机场官网博客']
  ] },
  { range: [201, 240], name: '跑路机场名单专题（风险与购买安全）', items: [
    ['/airport-risk-list/', '查询与导航', '跑路机场名单|跑路机场名单2027|2027跑路机场名单|跑路机场|机场跑路查询|机场跑路记录|机场运营状态查询|机场风险查询|机场风险名单|如何避免机场跑路|机场历史域名查询|机场历史运营记录|机场服务异常|机场运营异常|机场恢复运营|机场风险预警|机场运营风险档案|机场停止运营名单'],
    [A('runaway-warning-signs'), '风险识别', '机场跑路|机场跑路事件|如何判断机场跑路|机场跑路前的征兆|机场客服失联|机场节点全部失效|机场停止更新'],
    [A('verify-official-site-domain-to-brand'), '核实方法', '机场官网风险核实'],
    [A('unreachable-vs-shutdown-signals'), '问题判别', '机场停止服务|机场官网打不开|机场官网失效|机场官网关闭|机场域名失效'],
    [A('monthly-vs-yearly-plan-risk'), '购买决策', '机场购买风险|机场年付风险|机场月付还是年付|机场套餐购买风险'],
    [A('after-airport-shutdown-steps'), '问题解决', '机场跑路怎么办|机场退款问题'],
    [A('why-defunct-airports-still-in-search'), '信息', '机场停止运营'],
    ['/registration-guide/', '操作', '机场购买注意事项'],
    ['/security/', '信息', '机场购买安全指南']
  ] }
];
