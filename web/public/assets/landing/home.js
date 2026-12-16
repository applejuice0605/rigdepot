/* 落地页的交互：滚动进度 → 3D 场景、架构图连线、实例演示（同步清单、分步组件、报错率折线）、进入原型的过渡。
   3D 场景（assets/scene.js，含 three.js）在首屏文字画出来之后才加载；加载不了、不支持 WebGL 或设备要求减少动效时各有兜底。 */
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const narrow = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)')
  const theme = () => (isDark() ? 'dark' : 'light')
  const Q = new URLSearchParams(location.search)
  // 中英文：页面本身由 site/pages.mjs 按语言生成；这里只有脚本里拼出来的几句话，两种语言写在一起
  const EN = root.lang === 'en', t = (zh, en) => (EN ? en : zh)
  const BASE = root.dataset.base || ''   // 英文页在 /en/，图片等资源在上一级

  /* ---------- 舞台：滚动进度 ---------- */
  const stage = $('#stage'), canvas = $('#scene'), acts = $$('.act'), navs = $$('.acts-nav a')
  let tops = [], end = 1, vh = 1, capBoxes = []
  const measure = () => {
    vh = innerHeight
    // 01–04 段正文停靠时占的框（.cap 是 sticky，停在 top: 22vh）：3D 场景据此把落进正文的工位名牌收起
    capBoxes = narrow.matches ? [] : $$('.cap').map((c) => { const r = c.getBoundingClientRect(), top = vh * 0.22; return { right: r.right, top, bottom: top + r.height } })
    const base = stage.getBoundingClientRect().top + scrollY
    tops = acts.map((a) => base + a.offsetTop)
    end = base + stage.offsetHeight - vh
  }
  // p = i 表示第 i 段的顶边到了视口顶：0 首屏、1 散乱、2 入库、3 下发、4 回流
  const progress = () => {
    const y = scrollY, n = tops.length - 1
    if (y <= tops[0]) return 0
    for (let i = 0; i < n; i++) if (y < tops[i + 1]) return i + (y - tops[i]) / (tops[i + 1] - tops[i])
    return n + Math.min(1, (y - tops[n]) / Math.max(1, end - tops[n])) * 0.5
  }
  // 每段文字进场时淡入、离开停靠位置时淡出，转场中间不会两段叠着读
  const caps = $$('.cap')
  const fadeCaps = () => {
    const m = narrow.matches
    for (const c of caps) {
      const r = c.getBoundingClientRect()
      if (r.bottom < -40 || r.top > vh + 40) continue
      const enter = (vh - r.top) / (vh * 0.24)
      const leave = m ? 1 - (vh - r.bottom - 26) / (vh * 0.16) : (r.top - vh * 0.11) / (vh * 0.1)
      c.style.opacity = Math.max(0, Math.min(1, enter, leave)).toFixed(3)
    }
  }
  let lastAct = -1
  const onScroll = () => {
    fadeCaps()
    const p = progress(), act = Math.max(0, Math.min(4, Math.round(p + 0.3)))
    if (act === lastAct) return
    lastAct = act
    stage.classList.toggle('at-hero', act === 0); stage.classList.toggle('in-acts', act > 0)
    navs.forEach((a, i) => (i + 1 === act ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')))
    readout(act === 4)
  }

  /* 回流那一段的读数：跟着脉冲轻轻跳。数字是示意的，页面上写明了 */
  let tick = 0
  const fmt = (n) => n.toLocaleString('en-US')
  const readout = (on) => {
    clearInterval(tick); tick = 0
    if (!on || reduced) return
    let rate = 12.4, sess = 1284
    tick = setInterval(() => {
      rate = Math.max(10.8, Math.min(13.9, rate + (Math.random() - 0.52) * 0.5)); sess += 1 + Math.floor(Math.random() * 3)
      $('#r-rate').textContent = rate.toFixed(1); $('#r-sess').textContent = fmt(sess)
    }, 1100)
  }

  /* ---------- 3D 场景：懒加载 + 兜底 ---------- */
  let scene = null
  const fallback = () => {
    if (stage.classList.contains('is-fallback')) return
    const img = new Image(); img.alt = ''; img.decoding = 'async'
    img.src = `${BASE}assets/poster-${theme()}.jpg`
    $('#poster').replaceChildren(img); stage.classList.remove('is-live'); stage.classList.add('is-fallback')
  }
  const webgl2 = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch (e) { return false } }
  const boot = () => {
    if (Q.has('nogl') || !webgl2()) return fallback()
    import('./assets/scene.js').then((m) => {
      scene = m.createScene({
        canvas, hud: $('#hud'), readout: $('#readout'), theme: theme(), mobile: narrow.matches, reduced,
        getProgress: progress,
        labels: EN ? { types: { knowledge: 'Knowledge', agent: 'Agent', workflow: 'Workflow', mcp: 'MCP', skill: 'Skill' }, quarantine: 'Blocked at intake' } : null,
        // 当前这一段正文停靠的框：工位名牌落进去时收起，不压在正文上（手机上正文在画面下方，不用）
        textBox: (p) => capBoxes[Math.min(capBoxes.length, Math.max(1, Math.round(p))) - 1] || null,
        onReady: () => { stage.classList.add('is-live'); if (!reduced && !narrow.matches && matchMedia('(pointer: fine)').matches && !Q.has('p')) import('./assets/smooth.js').then((s) => { window.__smooth = s.createSmooth() }).catch(() => {}) },
        onLost: fallback,
      })
      window.__rgd = scene
      if (Q.has('p')) scene.freeze(+Q.get('p'), Q.has('t') ? +Q.get('t') : 14.2)   // 调试 / 截图：?p=2.3 定格在某个进度
      visible()
    }).catch(fallback)
  }
  let onScreen = true
  const visible = () => { if (scene) (onScreen && !document.hidden ? scene.start() : scene.stop()) }
  new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; visible() }, { rootMargin: '80px' }).observe(stage)
  document.addEventListener('visibilitychange', visible)
  addEventListener('themechange', (e) => {
    if (scene) scene.setTheme(e.detail)
    if (stage.classList.contains('is-fallback')) { const i = $('#poster img'); if (i) i.src = `${BASE}assets/poster-${e.detail}.jpg` }
    const f = $('#bay-frame'); try { if (f.contentDocument) f.contentDocument.documentElement.dataset.theme = e.detail } catch (err) {}
  })
  let rz = 0, wasNarrow = narrow.matches
  addEventListener('resize', () => {
    clearTimeout(rz); rz = setTimeout(() => {
      // 跨过手机 / 桌面的分界：两套构图的模块数和工位数不同，重新载入最干净
      if (narrow.matches !== wasNarrow && scene) return location.reload()
      measure(); onScroll(); if (scene) scene.resize()
    }, 120)
  })
  addEventListener('scroll', onScroll, { passive: true })
  measure(); onScroll()
  addEventListener('load', () => { measure(); onScroll() })
  // 先让首屏文字画出来，再去拿 3D
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 80))
  requestAnimationFrame(() => idle(boot, { timeout: 600 }))

  /* ---------- 同步清单：rgd v0.1.0 的真实输出 ---------- */
  // 在一个临时主目录里，对开源仓库的 examples/resources（启用了可选的工作流 change-to-merge）
  // 依次运行 rgd --lang zh-CN sync --plan / sync / sync --yes-global / uninstall 得到的原文，
  // 只去掉了每行开头的两个空格。本机检测到的是真实安装的 Claude Code、Codex、OpenCode。
  // 重新生成：见 site/README.md「实例演示的真实输出」。
  const REAL = {"plan":{"lines":["检测到 AI 工具：Claude Code 2.1.330 · Codex 0.172.0 · OpenCode 2.4.1","将要写入  共 13 处 · 什么都还没改","","新文件和目录（全部以 rgd- 开头）","+ ~/.claude/commands/rgd-change-to-merge.md           新文件","+ ~/.claude/skills/rgd-code-review/                   新目录 · 1 个文件 · OpenCode 也从这里读","+ ~/.claude/skills/rgd-unit-testing/                  新目录 · 3 个文件 · OpenCode 也从这里读","+ ~/.agents/skills/rgd-change-to-merge/               新目录 · 1 个文件 · 这个工具没有斜杠命令，工作流以同名的 Skill 下发","+ ~/.agents/skills/rgd-code-review/                   新目录 · 1 个文件","+ ~/.agents/skills/rgd-unit-testing/                  新目录 · 3 个文件","+ ~/.config/opencode/commands/rgd-change-to-merge.md  新文件","","需要你同意：修改全局配置（原文件先备份到 ~/.rigdepot/backup/）","~ ~/.claude.json                                      mcpServers.rgd-gitlab：新增","~ ~/.claude.json                                      mcpServers.rgd-jira：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-gitlab：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-jira：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-gitlab：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-jira：新增","","不会改：你自己的技能、你自己的 MCP、钩子（默认不装）、项目目录","运行「rgd sync --repo ./resources」照此写入；「rgd sync --repo ./resources --skip-global」只写新文件"],"exit":0},"sync-noagree":{"lines":["检测到 AI 工具：Claude Code 2.1.330 · Codex 0.172.0 · OpenCode 2.4.1","","新文件和目录（全部以 rgd- 开头）","+ ~/.claude/commands/rgd-change-to-merge.md           新文件","+ ~/.claude/skills/rgd-code-review/                   新目录 · 1 个文件 · OpenCode 也从这里读","+ ~/.claude/skills/rgd-unit-testing/                  新目录 · 3 个文件 · OpenCode 也从这里读","+ ~/.agents/skills/rgd-change-to-merge/               新目录 · 1 个文件 · 这个工具没有斜杠命令，工作流以同名的 Skill 下发","+ ~/.agents/skills/rgd-code-review/                   新目录 · 1 个文件","+ ~/.agents/skills/rgd-unit-testing/                  新目录 · 3 个文件","+ ~/.config/opencode/commands/rgd-change-to-merge.md  新文件","","等你同意：没改","~ ~/.claude.json                                      mcpServers.rgd-gitlab：新增","~ ~/.claude.json                                      mcpServers.rgd-jira：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-gitlab：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-jira：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-gitlab：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-jira：新增","","完成  改了 7 处 · 清单在 ~/.rigdepot/manifest.json","这些在等你同意。运行「rgd sync --repo ./resources --yes-global」照改，或在终端里运行同步逐项确认。","要全部撤掉：rgd uninstall"],"exit":3},"sync-agree":{"lines":["检测到 AI 工具：Claude Code 2.1.330 · Codex 0.172.0 · OpenCode 2.4.1","","新文件和目录（全部以 rgd- 开头）","+ ~/.claude/commands/rgd-change-to-merge.md           新文件","+ ~/.claude/skills/rgd-code-review/                   新目录 · 1 个文件 · OpenCode 也从这里读","+ ~/.claude/skills/rgd-unit-testing/                  新目录 · 3 个文件 · OpenCode 也从这里读","+ ~/.agents/skills/rgd-change-to-merge/               新目录 · 1 个文件 · 这个工具没有斜杠命令，工作流以同名的 Skill 下发","+ ~/.agents/skills/rgd-code-review/                   新目录 · 1 个文件","+ ~/.agents/skills/rgd-unit-testing/                  新目录 · 3 个文件","+ ~/.config/opencode/commands/rgd-change-to-merge.md  新文件","","需要你同意：修改全局配置（原文件先备份到 ~/.rigdepot/backup/）","~ ~/.claude.json                                      mcpServers.rgd-gitlab：新增","~ ~/.claude.json                                      mcpServers.rgd-jira：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-gitlab：新增","~ ~/.codex/config.toml                                mcp_servers.rgd-jira：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-gitlab：新增","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-jira：新增","","完成  改了 13 处 · 清单在 ~/.rigdepot/manifest.json","要全部撤掉：rgd uninstall"],"exit":0},"undo-noagree":{"lines":["撤掉","- ~/.config/opencode/commands/rgd-change-to-merge.md  OpenCode 的 change-to-merge","- ~/.agents/skills/rgd-unit-testing/                  Codex 的 unit-testing","- ~/.agents/skills/rgd-code-review/                   Codex 的 code-review","- ~/.agents/skills/rgd-change-to-merge/               Codex 的 change-to-merge","- ~/.claude/skills/rgd-unit-testing/                  Claude Code 的 unit-testing · OpenCode 也从这里读，下次同步前会少了它","- ~/.claude/skills/rgd-code-review/                   Claude Code 的 code-review · OpenCode 也从这里读，下次同步前会少了它","- ~/.claude/commands/rgd-change-to-merge.md           Claude Code 的 change-to-merge","","完成  撤掉了 7 处","已删除 ~/.rigdepot。"],"exit":0},"undo-agree":{"lines":["撤掉","- ~/.config/opencode/commands/rgd-change-to-merge.md  OpenCode 的 change-to-merge","- ~/.agents/skills/rgd-unit-testing/                  Codex 的 unit-testing","- ~/.agents/skills/rgd-code-review/                   Codex 的 code-review","- ~/.agents/skills/rgd-change-to-merge/               Codex 的 change-to-merge","- ~/.claude/skills/rgd-unit-testing/                  Claude Code 的 unit-testing · OpenCode 也从这里读，下次同步前会少了它","- ~/.claude/skills/rgd-code-review/                   Claude Code 的 code-review · OpenCode 也从这里读，下次同步前会少了它","- ~/.claude/commands/rgd-change-to-merge.md           Claude Code 的 change-to-merge","","全局配置：只删 rgd 加的键（原文件先备份到 ~/.rigdepot/backup/）","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-jira：删除","~ ~/.config/opencode/opencode.json                    mcp.servers.rgd-gitlab：删除","~ ~/.codex/config.toml                                mcp_servers.rgd-jira：删除","~ ~/.codex/config.toml                                mcp_servers.rgd-gitlab：删除","~ ~/.claude.json                                      mcpServers.rgd-jira：删除","~ ~/.claude.json                                      mcpServers.rgd-gitlab：删除","","完成  撤掉了 13 处","已删除 ~/.rigdepot。"],"exit":0}}
  const CMD = { plan: 'rgd sync --plan --repo ./resources', sync: 'rgd sync --repo ./resources', undo: 'rgd uninstall' }
  const st = { mode: 'plan', agree: false }
  const out = $('#plan-out'), tabs = $$('.plan-tabs button')
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const kindOf = (path) => /\/commands\//.test(path) ? 'workflow' : /\.(json|toml)$/.test(path) ? 'mcp' : 'skill'
  // 把 rgd 打印的每一行按它本来的结构摆进页面：+ 新增、~ 改全局配置、- 撤掉；其余是标题、汇总和提示
  const render = (r) => {
    let html = '', group = '', i = 0, rows = '', heads = 0
    const flush = () => { if (group || rows) html += `<div class="pl-g">${group}${rows}</div>`; group = ''; rows = '' }
    const end = []
    r.lines.forEach((raw) => {
      const line = raw.trimEnd()
      if (!line) return
      const m = line.match(/^([+~-]) (\S+)\s{2,}(.*)$/)
      if (m) {
        const [, sign, path, note] = m, cls = ['pl-r']
        if (sign === '~') cls.push('global')
        if (sign === '-') cls.push('gone')
        if (sign === '~' && /等你同意/.test(group)) cls.push('wait', 'skip')
        if (/没有斜杠命令/.test(note)) cls.push('down')
        rows += `<div class="${cls.join(' ')}" style="--k:var(--k-${kindOf(path)});--i:${i++}"><i>${sign === '-' ? '−' : sign}</i><code>${esc(path)}</code><span>${esc(note)}</span></div>`
        return
      }
      const sum = line.match(/^(将要写入|完成)\s+(.*)$/)
      if (sum) { flush(); html += `<p class="pl-sum"><b>${sum[1]}</b>${esc(sum[2])}</p>`; return }
      if (/^检测到 AI 工具/.test(line)) { html += `<p class="pl-det">${esc(line)}</p>`; return }
      if (/^(新文件和目录|需要你同意|等你同意|撤掉|全局配置)/.test(line)) { flush(); group = `<p class="pl-gh">${esc(line)}</p>`; heads++; return }
      end.push(line)
    })
    flush()
    if (end.length || r.exit) html += `<div class="pl-end">${end.map((l) => `<span>${esc(l)}</span>`).join('')}<span class="pl-exit">${t('退出码', 'exit code')} ${r.exit}</span></div>`
    return html
  }
  const draw = () => {
    const key = st.mode === 'plan' ? 'plan' : `${st.mode}-${st.agree ? 'agree' : 'noagree'}`
    const cmd = CMD[st.mode] + (st.mode === 'sync' && st.agree ? ' --yes-global' : '')
    const ask = `<label class="pl-ask"><input type="checkbox" id="pl-agree" ${st.agree ? 'checked' : ''}><span>${t('同意修改全局配置', 'Allow changes to global config')} <small>${t('写入时加 --yes-global；不加又没有终端可以问你时，全局配置一个字节都不改', 'adds --yes-global; without it, and with no terminal to ask you, not one byte of global config changes')}</small></span></label>`
    out.innerHTML = `<p class="pl-cmd"><span>$</span>${esc(cmd)}</p>` + render(REAL[key]) + (st.mode === 'plan' ? '' : ask)
    out.setAttribute('aria-labelledby', 'tab-' + st.mode)
  }
  const setMode = (m, focus) => {
    st.mode = m
    tabs.forEach((b) => { const s = b.dataset.mode === m; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; if (s && focus) b.focus() })
    draw()
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => setMode(b.dataset.mode))
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { e.preventDefault(); setMode(tabs[(i + d + tabs.length) % tabs.length].dataset.mode, true) }
    })
  })
  out.addEventListener('change', (e) => { if (e.target.id === 'pl-agree') { st.agree = e.target.checked; draw(); const c = $('#pl-agree'); if (c) c.focus() } })
  draw()

  /* ---------- 架构图：按节点的实际位置画连线 ---------- */
  // 桌面横排：A→B→C→D 一条主线，回流从 C 上方绕回 B，「没有服务端」从 A 下方绕到 C，D 往下直连你们自己的系统。
  // 纵排（--arch-v: 1）：主线竖着走，回流和旁路分别走左右两条边轨。
  const arch = $('#arch-map'), wires = $('#arch-wires')
  const WF = { pull: '', down: 'key', write: 'bypass', bypass: 'bypass', back: 'data', direct: 'data' }
  const NS = 'http://www.w3.org/2000/svg'
  // 正交折线 → 带圆角的路径
  const route = (pts, r = 10) => {
    let d = `M${pts[0][0]} ${pts[0][1]}`
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x, y] = pts[i], [x1, y1] = pts[i + 1]
      const a = Math.min(r, Math.hypot(x - x0, y - y0) / 2), b = Math.min(r, Math.hypot(x1 - x, y1 - y) / 2)
      const ux = Math.sign(x - x0), uy = Math.sign(y - y0), vx = Math.sign(x1 - x), vy = Math.sign(y1 - y)
      d += ` L${x - ux * a} ${y - uy * a} Q${x} ${y} ${x + vx * b} ${y + vy * b}`
    }
    const e = pts[pts.length - 1]
    return d + ` L${e[0]} ${e[1]}`
  }
  const arrow = (pts) => {
    const [x0, y0] = pts[pts.length - 2], [x, y] = pts[pts.length - 1], ux = Math.sign(x - x0), uy = Math.sign(y - y0), s = 5
    return `M${x - ux * s - uy * s} ${y - uy * s - ux * s} L${x} ${y} L${x - ux * s + uy * s} ${y - uy * s + ux * s}`
  }
  const drawArch = () => {
    if (!arch) return
    const R = arch.getBoundingClientRect()
    const box = (n) => { const r = $(`[data-node="${n}"]`, arch).getBoundingClientRect(), l = r.left - R.left, t = r.top - R.top; return { l, t, r: l + r.width, b: t + r.height, cx: l + r.width / 2, h: r.height } }
    const A = box('repo'), B = box('srv'), C = box('cli'), D = box('tools'), E = box('own')
    const v = getComputedStyle(arch).getPropertyValue('--arch-v').trim() === '1'
    const W = {}, L = {}   // 连线的折点、标签的位置和摆法
    if (!v) {
      const y = A.t + 26, yb = E.t + E.h / 2, yr = A.t - 30
      W.pull = [[A.r, y], [B.l, y]]; L.pull = [(A.r + B.l) / 2, y]
      W.down = [[B.r, y], [C.l, y]]; L.down = [(B.r + C.l) / 2, y]
      W.write = [[C.r, y], [D.l, y]]; L.write = [(C.r + D.l) / 2, y]
      W.bypass = [[A.cx, A.b], [A.cx, yb], [C.cx, yb], [C.cx, C.b]]; L.bypass = [(A.cx + C.cx) / 2, yb]
      W.back = [[C.cx, C.t], [C.cx, yr], [B.cx, yr], [B.cx, B.t]]; L.back = [(B.cx + C.cx) / 2, yr]
      W.direct = [[D.cx, D.b], [D.cx, E.t]]; L.direct = [D.cx, (D.b + E.t) / 2, 'sideL']   // 标签放在线的左边，免得在 1100–1300px 宽时越出右边
    } else {
      const xr = R.width - 14, xl = 14, yA = A.t + 26, yC = C.t + 26, yB2 = B.t + 78, yC2 = C.t + 78
      const vline = (P, Q) => [[P.cx, P.b], [Q.cx, Q.t]]
      W.pull = vline(A, B); W.down = vline(B, C); W.write = vline(C, D); W.direct = vline(D, E)
      for (const [k, P, Q] of [['pull', A, B], ['down', B, C], ['write', C, D], ['direct', D, E]]) L[k] = [P.cx, (P.b + Q.t) / 2, 'side']
      W.bypass = [[A.r, yA], [xr, yA], [xr, yC], [C.r, yC]]; L.bypass = [xr, (yA + yC) / 2, 'vert']
      W.back = [[C.l, yC2], [xl, yC2], [xl, yB2], [B.l, yB2]]; L.back = [xl, (yC2 + yB2) / 2, 'vert']
    }
    wires.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`)
    wires.replaceChildren(...Object.entries(W).map(([k, pts]) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', `w w-${k}`); g.dataset.f = WF[k]
      const d = route(pts)
      g.innerHTML = `<path class="w-base" d="${d}"/><path class="w-flow" d="${d}"/><path class="w-arr" d="${arrow(pts)}"/>`
      return g
    }))
    $$('.aw-l', arch).forEach((el) => {
      const p = L[el.dataset.w]; if (!p) return
      el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'
      el.classList.toggle('side', p[2] === 'side'); el.classList.toggle('side-l', p[2] === 'sideL'); el.classList.toggle('vert', p[2] === 'vert'); el.classList.add('on')
    })
    if (arch.dataset.focus) focusArch(arch.dataset.focus)
  }
  // 三条要点：指上去（或点一下）时，图里只亮和它有关的节点、连线和标签
  const focusArch = (f) => {
    if (f) arch.dataset.focus = f; else delete arch.dataset.focus
    $$('[data-f]', arch).forEach((el) => el.classList.toggle('hot', !!f && el.dataset.f.split(' ').includes(f)))
    $$('.arch-pts li').forEach((li) => li.classList.toggle('on', li.dataset.focus === f))
  }
  if (arch) {
    if ('ResizeObserver' in window) new ResizeObserver(drawArch).observe(arch); else addEventListener('resize', drawArch)
    drawArch()
    $$('.arch-pts li').forEach((li) => {
      const f = li.dataset.focus
      li.addEventListener('mouseenter', () => focusArch(f)); li.addEventListener('mouseleave', () => focusArch(''))
      li.addEventListener('focus', () => focusArch(f)); li.addEventListener('blur', () => focusArch(''))
      li.addEventListener('click', () => focusArch(arch.dataset.focus === f ? '' : f))
    })
  }

  /* ---------- 实例演示：分步组件 ---------- */
  // 每个 [data-steps] 是一组标签页：点标签、按左右键或「下一步」切换；第一次滚进视口时自动往下播一遍（要求减少动效时不播）。
  const DUR = 4200
  $$('[data-steps]').forEach((box, n) => {
    const tabs = $$('.steps [role="tab"]', box), panels = $$('.step', box), next = $('.step-next', box)
    const base = (box.closest('.case') || box).id || 'steps' + n
    panels.forEach((p, k) => { p.id = `${base}-p${k}`; tabs[k].id = `${base}-t${k}`; tabs[k].setAttribute('aria-controls', p.id); p.setAttribute('aria-labelledby', tabs[k].id) })
    box.style.setProperty('--dur', DUR + 'ms')
    let cur = 0, timer = 0
    const show = (k, focus) => {
      cur = k
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === k); t.tabIndex = j === k ? 0 : -1 })
      panels.forEach((p, j) => p.classList.toggle('on', j === k))
      if (focus) tabs[k].focus()
      const last = k === tabs.length - 1
      next.firstChild.textContent = last ? t('重来', 'Replay') : (next.dataset.label || (next.dataset.label = next.firstChild.textContent))
      next.setAttribute('aria-label', last ? t('从头再来', 'Start over') : next.dataset.aria || (next.dataset.aria = next.getAttribute('aria-label')))
      box.dispatchEvent(new CustomEvent('step', { detail: k }))
    }
    const stop = () => { clearTimeout(timer); timer = 0; box.classList.remove('playing') }
    const play = () => {
      if (reduced) return
      box.classList.add('playing')
      const tick = () => { if (cur >= tabs.length - 1) return stop(); timer = setTimeout(() => { show(cur + 1); tick() }, DUR) }
      tick()
    }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { stop(); show(k) })
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (d) { e.preventDefault(); stop(); show((cur + d + tabs.length) % tabs.length, true) }
      })
    })
    next.addEventListener('click', () => { stop(); show((cur + 1) % tabs.length) })
    let played = false
    new IntersectionObserver((es) => {
      const e = es[0]
      if (e.isIntersecting && !played) { played = true; play() } else if (!e.isIntersecting) stop()
    }, { threshold: 0.45 }).observe(box)
    show(0)
  })

  /* ---------- 场景 4 的折线：Confluence MCP 每日报错率（示意数据） ---------- */
  const frSvg = $('#fr-svg')
  if (frSvg) {
    const RATE = [4.8, 5.6, 4.2, 6.1, 5.3, 5.9, 11.8, 17.9, 24.6, 31.2, 33.8, 34.5, 9.1, 5.4]
    const DAY = (i) => `11-${String(8 + i).padStart(2, '0')}`
    const SHOW = [6, 12, 12, 14], TH = 30, MAX = 40
    const FLAG = [null, null, [11, t('线索 #42', 'Issue #42')], [12, t('v5 发布', 'v5 released')]]
    let shown = 0, step = 0
    const draw = (animate) => {
      const w = frSvg.clientWidth || 480, h = frSvg.clientHeight || 240, pl = 30, pr = 14, pt = 22, pb = 24
      const x = (i) => pl + (i / (RATE.length - 1)) * (w - pl - pr), y = (v) => pt + (1 - v / MAX) * (h - pt - pb)
      const n = SHOW[step], pts = RATE.slice(0, n).map((v, i) => [x(i), y(v)])
      let s = ''
      for (const v of [0, 10, 20, 40]) s += `<line class="g" x1="${pl}" x2="${w - pr}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${pl - 8}" y="${y(v) + 3}" text-anchor="end">${v}</text>`
      s += `<line class="th" x1="${pl}" x2="${w - pr}" y1="${y(TH)}" y2="${y(TH)}"/><text class="ax" x="${pl - 8}" y="${y(TH) + 3}" text-anchor="end">30</text><text class="th-l" x="${pl + 4}" y="${y(TH) - 6}">${t('阈值 30%', 'threshold 30%')}</text>`
      s += `<text class="ax" x="${x(0)}" y="${h - 4}">${DAY(0)}</text><text class="ax" x="${x(RATE.length - 1)}" y="${h - 4}" text-anchor="end">${DAY(RATE.length - 1)}</text>`
      const f = FLAG[step]
      if (f) s += `<line class="flag" x1="${x(f[0])}" x2="${x(f[0])}" y1="${pt - 8}" y2="${h - pb}"/><text class="flag-l" x="${x(f[0]) + (f[0] > 11 ? -6 : 6)}" y="${pt - 10}" text-anchor="${f[0] > 11 ? 'end' : 'start'}">${f[1]}</text>`
      s += `<path class="ln" d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}"/>`
      pts.forEach((p, i) => { s += `<circle class="hit" cx="${p[0]}" cy="${p[1]}" r="11"><title>${DAY(i)} · ${t('报错率', 'error rate')} ${RATE[i]}%</title></circle><circle class="pt${RATE[i] > TH ? ' over' : ''}${i === n - 1 ? ' cur' : ''}" cx="${p[0]}" cy="${p[1]}" r="${i === n - 1 ? 4.5 : 3}"/>` })
      frSvg.innerHTML = s
      $('#fr-now').textContent = RATE[n - 1] + '%'
      const line = $('.ln', frSvg)
      if (animate && !reduced && n > shown && line.getTotalLength) {
        const total = line.getTotalLength(), from = shown ? (shown - 1) / (n - 1) : 0
        line.style.strokeDasharray = total; line.animate([{ strokeDashoffset: total * (1 - from) }, { strokeDashoffset: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.1,1)' })
        $$('.pt, .hit', frSvg).slice(Math.max(0, shown) * 2).forEach((c) => c.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 900 }))
      }
      shown = n
    }
    $('#case-friction [data-steps]').addEventListener('step', (e) => { step = e.detail; draw(true) })
    if ('ResizeObserver' in window) new ResizeObserver(() => draw(false)).observe(frSvg)
    step = 0; draw(false)
  }

  /* ---------- 正文区块进入视口时的轻微上移 ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { rootMargin: '0px 0px -8% 0px' })
    $$('.sec-h, .arch, .arch-pts, .case, .bay-wrap, .open2, .faq, .closing h2').forEach((el) => { el.classList.add('rv'); io.observe(el) })
  }
})()
