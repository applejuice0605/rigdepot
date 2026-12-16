/* 产品站的名字、地址和标志集中在这里。改名、换标志只改这一处（另见 docs/README.md 的命名表）。
   页面里写 <span data-b="name">…</span>，加载后替换成这里的值；HTML 里的原文只是兜底。 */
const BRAND = {
  name: 'Rigdepot',
  cli: 'rgd',
  cliLong: 'rigdepot',
  site: 'https://rigdepot.code2rich.com',
  // ---- 开源仓库和发布：只在这里定义一次 ----
  // 页面里 data-link="repo|releases|changelog" 的链接从这里取地址，data-b="version" 显示当前版本。
  // 发新版本时只改 version 这一行（releases 指向「最新的发布」，不用改）。
  repo: 'https://github.com/code2rich/rigdepot',
  releases: 'https://github.com/code2rich/rigdepot/releases/latest',
  changelog: 'https://github.com/code2rich/rigdepot/blob/main/CHANGELOG.zh-CN.md',
  version: 'v0.2.0',
  feedbackApi: '/api/feedback',
  // ---- 社区入口：只在这里定义一次 ----
  // 顶栏、落地页「怎么参与」、页脚、反馈页里 data-community="discord" 的元素都从这里取地址。
  // 现在的邀请 2026-12-25 过期，换成永久邀请时只改这一行；留空则这些入口全部隐藏。
  community: { discord: 'https://discord.gg/feGwwqs7x' },
  // ---- 标志：只在这里定义一次 ----
  // 定稿是方向 A「出库格」，源文件在 brand/final/。下面三段分别是 brand/final/mark-mono.svg、mark-16.svg 的图形
  // 和 wordmark.svg 的路径（node brand/tools/final.mjs 会核对它们和定稿文件是否一致）。页面里的 <span data-logo>、
  // <b data-wordmark> 从这里生成；墨色部分跟随 currentColor，点亮的一格固定用信号橙。
  // 标签页图标、应用图标、社交预览图是 brand/final/ 里的文件，由 site/build.sh 拷到站点的 /brand/。
  logo: '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M13 12h8a7 7 0 0 1 7 7v13a4 4 0 0 0 4 4h13a7 7 0 0 1 7 7v8a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7V19a7 7 0 0 1 7-7Z"/><rect x="36" y="6" width="22" height="22" rx="7" fill="#EF4A12"/></svg>',
  // 16px 像素对齐版：只在直接双击打开本地文件时当标签页图标（部署后用 /brand/favicon.svg）；深色标签栏里墨色自动换成雪白
  logo16: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><style>path{fill:#14161A}@media(prefers-color-scheme:dark){path{fill:#F2F0EA}}</style><path d="M2.5 3h3A1.5 1.5 0 0 1 7 4.5V8a1 1 0 0 0 1 1h3.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 13.5v-9A1.5 1.5 0 0 1 2.5 3Z"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="#EF4A12"/></svg>',
  // 字标（Archivo SemiBold、wdth 112，已转成路径，不依赖字体文件）。改名时按 brand/README.md 重新生成
  wordmark: '<svg viewBox="0 0 183 36.2" fill="currentColor" aria-hidden="true"><path d="M0 28.6V1.48H17.73Q20.67 1.48 22.58 2.58Q24.49 3.67 25.44 5.58Q26.39 7.48 26.39 9.94Q26.39 12.47 25.18 14.54Q23.96 16.61 21.52 17.72L27.21 28.6H21.05L16.07 18.72H5.55V28.6ZM5.55 14.09H16.73Q18.65 14.09 19.68 12.97Q20.72 11.86 20.72 9.99Q20.72 8.76 20.27 7.91Q19.81 7.06 18.92 6.62Q18.03 6.17 16.73 6.17H5.55ZM31.43 4.51V0.02H36.56V4.51ZM31.43 28.6V7.8H36.56V28.6ZM45.94 36.09Q44.35 36.09 42.97 35.58Q41.58 35.06 40.74 33.97Q39.89 32.87 39.89 31.14Q39.89 29.51 40.94 28.42Q41.98 27.33 43.43 26.8Q42.37 26.25 41.8 25.33Q41.23 24.42 41.23 23.26Q41.23 21.72 42.33 20.69Q43.42 19.66 45.07 19.38Q43.55 18.49 42.72 17.15Q41.88 15.8 41.88 14.15Q41.88 11.89 43.06 10.37Q44.24 8.86 46.53 8.09Q48.82 7.33 52.12 7.33Q53.41 7.33 54.59 7.48Q55.77 7.63 56.78 7.91Q58.4 7.09 59.16 6.07Q59.91 5.04 60.02 4.27H64.91Q64.89 5.67 64.31 6.74Q63.73 7.81 62.7 8.51Q61.66 9.21 60.19 9.54Q61.25 10.37 61.81 11.54Q62.37 12.71 62.37 14.15Q62.37 16.34 61.28 17.87Q60.19 19.39 58.06 20.18Q55.94 20.98 52.81 20.98H48.51Q47.53 20.98 46.99 21.36Q46.45 21.74 46.45 22.43Q46.45 23.06 46.97 23.48Q47.49 23.91 48.52 23.91H59.03Q61.68 23.91 63.24 25.53Q64.8 27.16 64.8 29.66Q64.8 31.53 63.82 32.98Q62.85 34.43 61.17 35.26Q59.49 36.09 57.34 36.09ZM47.3 32.45H57.18Q57.88 32.45 58.43 32.19Q58.98 31.93 59.31 31.44Q59.64 30.95 59.64 30.32Q59.64 29.29 58.97 28.76Q58.3 28.22 57.35 28.22H47.4Q46.39 28.22 45.72 28.78Q45.05 29.33 45.05 30.3Q45.05 31.26 45.69 31.85Q46.32 32.45 47.3 32.45ZM52.14 17.41Q54.57 17.41 55.91 16.62Q57.25 15.83 57.25 14.15Q57.25 12.47 55.91 11.68Q54.57 10.9 52.14 10.9Q49.7 10.9 48.36 11.68Q47.02 12.47 47.02 14.15Q47.02 15.3 47.62 16.02Q48.21 16.75 49.36 17.08Q50.51 17.41 52.14 17.41ZM76.33 29.07Q73.46 29.07 71.35 27.91Q69.24 26.75 68.08 24.33Q66.92 21.91 66.92 18.19Q66.92 14.46 68.08 12.06Q69.24 9.66 71.29 8.49Q73.35 7.33 76.02 7.33Q77.55 7.33 78.89 7.67Q80.23 8 81.29 8.67Q82.35 9.34 83.09 10.33H83.35V0.02H88.47V28.6H84.29L83.86 25.59H83.56Q82.35 27.42 80.47 28.25Q78.59 29.07 76.33 29.07ZM77.78 24.72Q79.63 24.72 80.86 23.99Q82.1 23.25 82.73 21.86Q83.37 20.47 83.37 18.45V18.03Q83.37 16.51 83.01 15.32Q82.65 14.14 81.93 13.34Q81.22 12.54 80.17 12.11Q79.12 11.69 77.74 11.69Q75.87 11.69 74.63 12.39Q73.39 13.09 72.79 14.47Q72.18 15.86 72.18 17.94V18.51Q72.18 20.57 72.8 21.95Q73.41 23.34 74.65 24.03Q75.89 24.72 77.78 24.72ZM104.33 29.07Q100.67 29.07 98.12 27.91Q95.58 26.74 94.25 24.33Q92.91 21.92 92.91 18.21Q92.91 14.52 94.23 12.11Q95.54 9.7 98.08 8.51Q100.61 7.33 104.23 7.33Q107.78 7.33 110.2 8.49Q112.61 9.66 113.83 11.98Q115.04 14.3 115.04 17.82V19.47H98.23Q98.33 21.41 99.04 22.66Q99.75 23.9 101.1 24.49Q102.46 25.07 104.42 25.07Q105.31 25.07 106.24 24.86Q107.18 24.64 107.97 24.19Q108.76 23.74 109.28 23.04Q109.79 22.34 109.85 21.37H114.97Q114.97 23.16 114.22 24.59Q113.47 26.02 112.07 27.02Q110.66 28.01 108.7 28.54Q106.74 29.07 104.33 29.07ZM98.27 15.96H109.67Q109.67 14.73 109.26 13.86Q108.85 12.99 108.11 12.43Q107.38 11.86 106.4 11.61Q105.43 11.35 104.27 11.35Q102.5 11.35 101.21 11.86Q99.91 12.36 99.19 13.39Q98.47 14.42 98.27 15.96ZM119.48 35.7V7.8H123.66L124.09 10.82H124.39Q125.62 8.99 127.49 8.16Q129.36 7.33 131.62 7.33Q134.51 7.33 136.61 8.49Q138.71 9.66 139.87 12.07Q141.03 14.48 141.03 18.21Q141.03 21.91 139.87 24.33Q138.71 26.75 136.67 27.91Q134.62 29.07 131.93 29.07Q130.4 29.07 129.06 28.74Q127.72 28.4 126.66 27.73Q125.6 27.06 124.86 26.08H124.6V35.7ZM130.21 24.72Q132.1 24.72 133.33 24.02Q134.56 23.32 135.16 21.93Q135.77 20.55 135.77 18.51V17.94Q135.77 15.86 135.16 14.46Q134.56 13.07 133.31 12.38Q132.07 11.69 130.17 11.69Q128.37 11.69 127.11 12.42Q125.86 13.15 125.22 14.55Q124.58 15.96 124.58 17.99V18.39Q124.58 19.89 124.94 21.08Q125.31 22.27 126.02 23.07Q126.74 23.87 127.79 24.29Q128.84 24.72 130.21 24.72ZM156 29.07Q152.32 29.07 149.76 27.88Q147.19 26.69 145.86 24.27Q144.54 21.85 144.54 18.19Q144.54 14.5 145.86 12.1Q147.19 9.7 149.76 8.51Q152.32 7.33 156 7.33Q159.7 7.33 162.26 8.51Q164.82 9.7 166.14 12.1Q167.47 14.5 167.47 18.19Q167.47 21.85 166.14 24.27Q164.82 26.69 162.26 27.88Q159.7 29.07 156 29.07ZM156 24.99Q158.05 24.99 159.42 24.26Q160.8 23.53 161.48 22.09Q162.17 20.64 162.17 18.53V17.86Q162.17 15.72 161.48 14.29Q160.8 12.86 159.42 12.13Q158.05 11.41 156 11.41Q153.96 11.41 152.58 12.13Q151.21 12.86 150.52 14.29Q149.84 15.72 149.84 17.86V18.53Q149.84 20.64 150.52 22.09Q151.21 23.53 152.58 24.26Q153.96 24.99 156 24.99ZM178.85 29.07Q176.74 29.07 175.48 28.37Q174.23 27.67 173.68 26.33Q173.13 24.99 173.13 23.1V11.89H169.92V7.8H173.26L174.25 1.86H178.25V7.8H182.83V11.89H178.25V22.67Q178.25 23.8 178.73 24.39Q179.21 24.99 180.56 24.99H182.83V28.42Q182.36 28.6 181.65 28.75Q180.95 28.9 180.2 28.98Q179.46 29.07 178.85 29.07Z"/></svg>',
  // Discord 标志（官方品牌资源里的 Clyde 图形，单色），跟随 currentColor，不用品牌紫底
  // GitHub 标志（Simple Icons 的单色图形，CC0），跟随 currentColor
  githubIcon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>',
  // 星标（描边五角星），跟随 currentColor
  starIcon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 3.3l2.68 5.43 5.99.87-4.33 4.23 1.02 5.97L12 17l-5.36 2.8 1.02-5.97L3.33 9.6l5.99-.87z"/></svg>',
  discordIcon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>',
}
const LOCAL = location.protocol === 'file:'
// 部署后：中文演示在 /demo/、英文演示在 /en/demo/（见 site/build.sh），都是相对本页的 demo/；
// 本地直接打开时指向仓库里的 prototype/index.html、prototype/en/index.html。英文页在 /en/：<html data-base="../">，仓库根在上一级
const PATHS = { demo: LOCAL ? (document.documentElement.dataset.base || '') + '../prototype/' + (document.documentElement.lang === 'en' ? 'en/' : '') + 'index.html' : 'demo/' }

function applyBrand() {
  document.querySelectorAll('[data-b]').forEach((el) => { const v = BRAND[el.dataset.b]; if (v) el.textContent = v })
  document.querySelectorAll('[data-href]').forEach((el) => { el.href = PATHS[el.dataset.href] || el.href })
  document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = BRAND.logo })
  document.querySelectorAll('[data-wordmark]').forEach((el) => { el.innerHTML = BRAND.wordmark + '<span class="sr">' + BRAND.name + '</span>' })
  // 仓库、发布页等外部链接：HTML 里的 href 只是兜底，这里统一改成 BRAND 的地址，新窗口打开
  document.querySelectorAll('[data-link]').forEach((el) => {
    const url = BRAND[el.dataset.link]
    if (!url) return
    el.href = url; el.target = '_blank'; el.rel = 'noopener'
  })
  // 社区入口：HTML 里写 hidden，有地址才显示（没有 JS 时不出现指错地方的链接）。
  // <a data-community="discord"> 填地址、新窗口打开；其他元素只跟着显隐
  document.querySelectorAll('[data-community]').forEach((el) => {
    const url = (BRAND.community || {})[el.dataset.community]
    if (!url) return
    if (el.tagName === 'A') { el.href = url; el.target = '_blank'; el.rel = 'noopener' }
    el.hidden = false
  })
  document.querySelectorAll('[data-icon]').forEach((el) => { const svg = BRAND[el.dataset.icon + 'Icon']; if (svg) el.innerHTML = svg })
  const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]')
  if (icon && LOCAL) icon.href = 'data:image/svg+xml,' + encodeURIComponent(BRAND.logo16)
  if (document.body.dataset.title) document.title = document.body.dataset.title.replace('{name}', BRAND.name)
  const top = document.querySelector('.top')
  if (top && !top.classList.contains('is-plain')) {
    const f = () => top.classList.toggle('solid', scrollY > 8)
    addEventListener('scroll', f, { passive: true }); f()
  }
}
const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
function toggleTheme() {
  const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t
  // 同时写原型用的键，进入在线原型时主题保持一致
  try { localStorage.setItem('theme', t) } catch (e) {}
  dispatchEvent(new CustomEvent('themechange', { detail: t }))
}
try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t } catch (e) {}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!document.documentElement.dataset.theme) dispatchEvent(new CustomEvent('themechange', { detail: isDark() ? 'dark' : 'light' })) })
// GitHub 星标数：页面上 [data-stars] 的元素显示仓库的 star 数。主人 2026-11-25 同意在浏览器里请求 GitHub 的公开接口
// （只这一个外部地址；不带 cookie、不带来源页）。取不到就保持隐藏，按钮只显示「Star」；同一个标签页里缓存一小时，
// 未登录的接口每小时只给 60 次。
function loadStars() {
  const els = document.querySelectorAll('[data-stars]')
  if (!els.length || LOCAL || !BRAND.repo) return
  const show = (n) => {
    const t = n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n)
    els.forEach((el) => { el.textContent = t; el.title = n + ' stars'; el.hidden = false })
  }
  const KEY = 'site-stars'
  try { const c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < 3600e3 && Number.isInteger(c.n)) return show(c.n) } catch (e) {}
  if (!window.fetch) return
  fetch(BRAND.repo.replace('https://github.com/', 'https://api.github.com/repos/'), { headers: { Accept: 'application/vnd.github+json' }, credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const n = d && d.stargazers_count
      if (!Number.isInteger(n)) return
      show(n)
      try { sessionStorage.setItem(KEY, JSON.stringify({ n, t: Date.now() })) } catch (e) {}
    })
    .catch(() => {})
}
// 中文 / EN：两种语言是两套独立的静态页面（/ 和 /en/，由 site/pages.mjs 生成）。
// 切换时带上当前的 #锚点，并记住选择（只有点过「中 / EN」才算选过）；选过的语言下次直接用。没选过时，浏览器语言和页面
// 不一致就在角落提示，关掉就不再提示；不按浏览器语言自动跳转（搜索引擎和 AI 爬虫按 hreflang 各读各的）。
document.addEventListener('DOMContentLoaded', applyBrand)
