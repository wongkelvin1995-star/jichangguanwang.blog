// 全站统一配置。域名由站长最终提供：在环境变量 SITE_URL 中设置，或直接填写下面的默认值。
export const SITE = {
  name: '机场官网',
  nameEn: 'Airport Website Journal',
  // 站长于 2026-12-05 确认的正式域名；设置环境变量 SITE_URL 可临时覆盖
  url: (process.env.SITE_URL || 'https://jichangguanwang.blog').replace(/\/$/, ''),
  lang: 'zh-CN',
  contentYear: 2026,
  datePublished: '2026-12-05',
  dateModified: '2026-12-05',
  // 站长指定公开的纠错邮箱；可用环境变量 CONTACT_EMAIL 覆盖
  contactEmail: process.env.CONTACT_EMAIL || 'jichangzhinan666@proton.me',
  // IndexNow 密钥（公开文件，非机密）；可用环境变量 INDEXNOW_KEY 覆盖
  indexNowKey: process.env.INDEXNOW_KEY || 'f66f9033230945a5b73b8934b9dbaa00'
};
