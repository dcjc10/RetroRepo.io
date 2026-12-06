#!/usr/bin/env node
/** One-screen QA harness: build, serve dist, drive Chrome, report. Usage: npm run qa [-- --skip-build].
 *  Missing hooks are recorded as failures, so this works before and after the one-screen rework. */
import { spawn } from 'node:child_process'
import { existsSync, promises as fs } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const OUT = path.join(ROOT, 'qa', 'out')
const BASE_PATH = '/RetroRepo.io/'
const STEP_TIMEOUT = 15_000
const BUILD_TIMEOUT = 180_000
const APP_TIMEOUT = 10_000
const NOISE = /favicon\.ico/i
const SEL = {
  app: '[data-testid="app"]', cmd: '[data-cmd]', project: '[data-project]', dossierOpen: '[data-dossier-open]', dossier: '[data-testid="dossier"]',
  tab: '[data-testid="dossier-tab"]', page: '[data-testid="dossier-page"]', next: '[data-testid="dossier-next"]', prev: '[data-testid="dossier-prev"]',
  close: '[data-testid="dossier-close"]', prompt: '[data-testid="prompt-input"]', bootSkip: '[data-testid="boot-skip"]',
  statusLive: '[data-testid="status-live"]', scrollGuard: '[data-scroll-guard]', logEntry: '[data-testid="log-entry"]', log: '[data-testid="log"]',
}
const VIEWPORTS = [[360, 640, true], [390, 844, true], [430, 932], [640, 360, true], [768, 1024], [1024, 640], [1280, 800], [1440, 900], [1920, 1080]].map(([width, height, mobile]) => ({ width, height, mobile: Boolean(mobile), name: `${width}x${height}` }))
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
}
const flags = new Set(process.argv.slice(2))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const now = () => new Date().toISOString()
const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/')
const safe = (value) => String(value).replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'state'
function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      const send = (status, body, type = 'text/plain; charset=utf-8') => {
        const buffer = Buffer.isBuffer(body) ? body : Buffer.from(body)
        res.writeHead(status, { 'Content-Type': type, 'Content-Length': buffer.length, 'Cache-Control': 'no-store' })
        res.end(req.method === 'HEAD' ? undefined : buffer)
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'method not allowed')
      let pathname
      try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname) } catch { return send(400, 'bad request') }
      if (pathname === BASE_PATH.slice(0, -1)) { res.writeHead(301, { Location: BASE_PATH }); return res.end() }
      if (!pathname.startsWith(BASE_PATH)) return send(404, 'outside app base path')
      let relative = pathname.slice(BASE_PATH.length)
      if (!relative || relative.endsWith('/')) relative += 'index.html'
      const candidate = path.resolve(DIST, relative)
      const within = path.relative(DIST, candidate)
      if (within.startsWith('..') || path.isAbsolute(within)) return send(403, 'forbidden')
      // SPA fallback: unknown paths get dist/index.html.
      const stat = await fs.stat(candidate).catch(() => null)
      const file = stat ? (stat.isFile() ? candidate : path.join(candidate, 'index.html')) : path.join(DIST, 'index.html')
      try { send(200, await fs.readFile(file), MIME[path.extname(file)] || 'application/octet-stream') }
      catch (err) { send(500, `cannot read ${rel(file)}: ${err.message}`) }
    })
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({ server, url: `http://127.0.0.1:${port}${BASE_PATH}` })
    })
  })
}
function runBuild() {
  return new Promise((resolve) => {
    const started = Date.now()
    let output = ''
    const child = spawn('npm run build', { cwd: ROOT, shell: true, env: process.env })
    const timer = setTimeout(() => { output += `\n[qa] build exceeded ${BUILD_TIMEOUT}ms and was killed`; child.kill() }, BUILD_TIMEOUT)
    child.stdout.on('data', (chunk) => (output += chunk))
    child.stderr.on('data', (chunk) => (output += chunk))
    child.on('error', (err) => { clearTimeout(timer); resolve({ run: true, ok: false, code: null, output: `${output}\n${err.message}`, durationMs: Date.now() - started }) })
    child.on('close', (code) => { clearTimeout(timer); resolve({ run: true, ok: code === 0, code, output, durationMs: Date.now() - started }) })
  })
}
function resolveChrome() {
  const home = process.env.HOME || process.env.USERPROFILE || ''
  const found = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    home && path.join(home, 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'),
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  ].filter(Boolean).find((candidate) => existsSync(candidate))
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to chrome.exe')
  return found
}
const newState = (name) => ({ name, ok: true, checks: 0, screenshots: [], failures: [], durationMs: 0 })
function addFailure(state, run, viewport, message, detail) {
  const failure = { viewport: viewport.name, state: state.name, message: String(message), detail: detail == null ? null : String(detail) }
  state.failures.push(failure); run.failures.push(failure); run.counts.failures += 1
}
async function inState(run, viewport, name, fn) {
  const state = newState(name), started = Date.now()
  try { await fn(state) } catch (err) { addFailure(state, run, viewport, 'state check crashed', err?.stack || String(err)) }
  state.durationMs = Date.now() - started; state.ok = state.failures.length === 0
  viewport.states.push(state); return state
}
async function snap(page, run, viewport, state, name) {
  try {
    await page.screenshot({ path: path.join(OUT, `${safe(name)}.png`), fullPage: false })
    const record = rel(path.join(OUT, `${safe(name)}.png`)); run.screenshots.push(record); run.counts.screenshots += 1; state.screenshots.push(record)
    return record
  } catch (err) { addFailure(state, run, viewport, `screenshot failed: ${safe(name)}`, err.message); return null }
}
function trackErrors(page, run, bucket) {
  const seen = new Set()
  const push = (kind, text, extra = {}) => {
    if (NOISE.test(text) || NOISE.test(extra.location || '')) return
    const key = `${kind}\n${text}\n${extra.location || ''}`
    if (seen.has(key)) return
    seen.add(key)
    const entry = { text, ...extra }; bucket[kind === 'console' ? 'consoleErrors' : 'pageErrors'].push(entry)
    run[kind === 'console' ? 'consoleErrors' : 'pageErrors'].push({ viewport: bucket.name, ...entry })
  }
  page.on('console', (msg) => { if (msg.type() === 'error') push('console', msg.text() || '(empty console error)', { location: msg.location()?.url || '' }) })
  page.on('pageerror', (err) => push('page', err?.message || String(err), { stack: err?.stack || null }))
}
async function checkLayout(page, state, run, viewport) {
  const m = await page.evaluate((guardSelector) => {
    const sizeOf = (el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth })
    const guards = []; for (const el of document.querySelectorAll(guardSelector)) {
      const rect = el.getBoundingClientRect(), style = getComputedStyle(el); if (rect.width <= 0 || rect.height <= 0 || style.display === 'none' || style.visibility === 'hidden') continue
      guards.push({ testid: el.getAttribute('data-testid') || '', tag: el.tagName.toLowerCase(), ...sizeOf(el) })
    }
    return { innerWidth, innerHeight, html: sizeOf(document.documentElement), body: sizeOf(document.body), guards }
  }, SEL.scrollGuard)
  let checks = 0
  const expect = (label, actual, limit) => { checks += 1; if (actual > limit + 1) addFailure(state, run, viewport, `${label} overflows`, `${actual}px > ${limit}px (+${actual - limit}px)`) }
  for (const [label, actual, limit] of [['page vertical scroll', m.html.scrollHeight, m.innerHeight], ['page horizontal scroll', m.html.scrollWidth, m.innerWidth],
    ['body vertical scroll', m.body.scrollHeight, m.innerHeight], ['body horizontal scroll', m.body.scrollWidth, m.innerWidth]]) expect(label, actual, limit)
  for (const guard of m.guards) {
    const label = guard.testid ? `scroll guard [data-testid="${guard.testid}"]` : `scroll guard <${guard.tag}>`; expect(`${label} vertical`, guard.scrollHeight, guard.clientHeight); expect(`${label} horizontal`, guard.scrollWidth, guard.clientWidth)
  }
  state.checks += checks; run.counts.checks += checks
}
const discoverHooks = (page) => page.evaluate((selectors) => Object.fromEntries(Object.entries(selectors).map(([name, selector]) => [name, document.querySelectorAll(selector).length])), {
  app: SEL.app, cmd: SEL.cmd, project: SEL.project, dossierOpen: SEL.dossierOpen, dossier: SEL.dossier, dossierTab: SEL.tab, dossierPage: SEL.page, dossierNext: SEL.next, dossierPrev: SEL.prev, dossierClose: SEL.close,
  prompt: SEL.prompt, bootSkip: SEL.bootSkip, statusLive: SEL.statusLive, scrollGuard: SEL.scrollGuard,
})
const textOf = (page, selector) => page.$eval(selector, (el) => (el.textContent || '').trim()).catch(() => null)
const countOf = (page, selector) => page.$$eval(selector, (els) => els.length).catch(() => 0)
async function dismissBoot(page) {
  const skip = await page.$(SEL.bootSkip).catch(() => null)
  if (skip) { try { await skip.click() } catch { await page.keyboard.press('Escape') } } else { await page.keyboard.press('Escape') }
  await sleep(400)
}
async function visibleLabels(page, selector) {
  const labels = []
  for (const handle of await page.$$(selector)) {
    const box = await handle.boundingBox().catch(() => null)
    if (!box || box.width <= 1 || box.height <= 1) continue
    labels.push(await handle.evaluate((el) => el.getAttribute('data-dossier-open') || el.getAttribute('data-tab') || ''))
  }
  return labels
}
async function clickCommand(page, command) {
  const button = await page.$(`[data-cmd="${command}"]`).catch(() => null)
  if (!button) return false
  try { await button.click(); await sleep(300); return true } catch { return false }
}
async function clickVisibleNth(page, selector, index) {
  let visible = 0
  for (const handle of await page.$$(selector)) {
    const box = await handle.boundingBox().catch(() => null)
    if (!box || box.width <= 1 || box.height <= 1) continue
    if (visible === index) {
      const meta = await handle.evaluate((el) => ({ label: el.getAttribute('data-dossier-open') || el.getAttribute('data-tab') || (el.textContent || '').trim().slice(0, 40) }))
      await handle.click()
      return meta
    }
    visible += 1
  }
  throw new Error(`${selector} visible index ${index} not found (${visible} visible)`)
}
async function clickIfEnabled(page, selector) {
  const control = await page.$(selector).catch(() => null)
  if (!control) return false
  const state = await control.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return {
      enabled: !(el.disabled === true || el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('disabled')),
      visible: rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden',
    }
  }).catch(() => null)
  if (!state?.enabled || !state.visible) return false
  await control.click()
  return true
}
async function closeDossier(page) {
  const close = await page.$(SEL.close).catch(() => null)
  if (close) { try { await close.click(); await sleep(150); return } catch { /* fall back to Escape */ } }
  await page.keyboard.press('Escape')
  await sleep(150)
}
async function runCommands(page, viewport, run, config) {
  let commands
  try {
    commands = await page.$$eval(SEL.cmd, (els) => els.map((el, index) => ({ index, key: el.getAttribute('data-cmd') || `button-${index + 1}` })))
  } catch { return }
  viewport.commands = commands.map((command) => command.key)
  const shouldSnap = config.width === 1440 || config.width === 390
  for (const command of commands) {
    await inState(run, viewport, `command:${command.key}`, async (state) => {
      try {
        const buttons = await page.$$(SEL.cmd)
        if (!buttons[command.index]) throw new Error(`[data-cmd] button ${command.index} disappeared`)
        await buttons[command.index].click()
        await sleep(300)
        await checkLayout(page, state, run, viewport)
      } finally { if (shouldSnap) await snap(page, run, viewport, state, `${viewport.name}-cmd-${command.key}`) }
    })
  }
}
async function runDossiers(page, viewport, run) {
  const commands = ['projects', 'whoami', 'stack', 'timeline', 'contact', 'help'], targets = []
  // Openers live inside command views, so discover up to three unique targets first.
  for (const command of commands) {
    if (targets.length >= 3 || !(await clickCommand(page, command))) continue
    const labels = await visibleLabels(page, SEL.dossierOpen).catch(() => [])
    for (const label of labels) if (label && !targets.includes(label) && targets.length < 3) targets.push(label)
  }
  if (targets.length < 3) {
    const state = newState('dossier:discovery'); addFailure(state, run, viewport, 'dossier openers missing', `expected 3 ${SEL.dossierOpen} targets, found ${targets.length}: ${targets.join(', ')}`)
    state.ok = false; viewport.states.push(state)
  }
  for (const target of targets) {
    let found = false
    for (const command of commands) {
      if (!(await clickCommand(page, command))) continue
      const labels = await visibleLabels(page, SEL.dossierOpen).catch(() => [])
      const index = labels.indexOf(target)
      if (index < 0) continue
      found = true
      await inState(run, viewport, `dossier:${target}`, async (state) => {
        await clickVisibleNth(page, SEL.dossierOpen, index)
        await page.waitForSelector(SEL.dossier, { visible: true, timeout: STEP_TIMEOUT })
        await sleep(250); await checkLayout(page, state, run, viewport)
        let tabs = []
        try { tabs = await page.$$eval(SEL.tab, (els) => els.map((el, tabIndex) => ({ index: tabIndex, id: el.getAttribute('data-tab') || `tab-${tabIndex + 1}` }))) } catch { tabs = [] }
        if (!tabs.length) addFailure(state, run, viewport, 'dossier has no tabs', `${target} opened with zero ${SEL.tab}`)
        for (const tab of tabs) {
          const handle = (await page.$$(SEL.tab))[tab.index]
          if (!handle) throw new Error(`dossier tab ${tab.index} disappeared`)
          await handle.click(); await sleep(250)
          const firstPage = await textOf(page, SEL.page)
          await snap(page, run, viewport, state, `${viewport.name}-dossier-${target}-${tab.id}-page1`)
          await checkLayout(page, state, run, viewport)
          let pages = 1, lastPage = firstPage
          while (pages < 40 && await clickIfEnabled(page, SEL.next)) {
            await sleep(150); pages += 1; await checkLayout(page, state, run, viewport)
            const currentPage = await textOf(page, SEL.page)
            if (currentPage && lastPage && currentPage === lastPage) { addFailure(state, run, viewport, 'next did not advance page', `${tab.id} stayed on ${currentPage}`); break }
            lastPage = currentPage
          }
          for (let step = 0; step < 40 && await clickIfEnabled(page, SEL.prev); step += 1) {
            await sleep(150)
            const currentPage = await textOf(page, SEL.page)
            if (!currentPage || !firstPage || currentPage === firstPage) break
          }
          const returnedPage = await textOf(page, SEL.page); if (firstPage && returnedPage && returnedPage !== firstPage) addFailure(state, run, viewport, 'prev did not return to page 1', `${returnedPage} != ${firstPage}`)
        }
        // The dialog must trap Tab in both directions. Checked once per viewport.
        if (target === targets[0]) {
          const close = await page.$(SEL.close)
          if (close) {
            await close.focus().catch(() => {})
            let escaped = false
            for (let step = 0; step < 24 && !escaped; step += 1) {
              await page.keyboard.press('Tab')
              escaped = await page.evaluate(() => !document.activeElement?.closest('[data-testid="dossier"]'))
            }
            for (let step = 0; step < 8 && !escaped; step += 1) {
              await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); await page.keyboard.up('Shift')
              escaped = await page.evaluate(() => !document.activeElement?.closest('[data-testid="dossier"]'))
            }
            if (escaped) addFailure(state, run, viewport, 'focus escaped the dossier trap', 'Tab moved focus outside [data-testid="dossier"]')
          }
        }
      })
      await closeDossier(page).catch(() => {})
      break
    }
    if (!found) {
      const state = newState(`dossier:${target}`); addFailure(state, run, viewport, 'dossier opener disappeared', `${target} was not visible in any command view`)
      state.ok = false; viewport.states.push(state)
    }
  }
}
async function runKeyboard(page, baseUrl, viewport, run) {
  const state = await inState(run, viewport, 'keyboard', async (current) => {
    let prompt = await page.$(SEL.prompt)
    if (!prompt) { current.skipped = 'prompt missing'; return }
    current.ran = true

    // 1-6 must fire from the page and from a focused deck button, but a digit
    // typed while the prompt is focused must stay in the prompt.
    await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
    await page.keyboard.press('2'); await sleep(250)
    if ((await page.$eval('[data-cmd="projects"]', (el) => el.getAttribute('aria-current')).catch(() => null)) !== 'true') {
      addFailure(current, run, viewport, '1-6 failed from the page', 'pressing 2 did not activate projects')
    }
    await page.click('[data-cmd="whoami"]'); await sleep(200)
    await page.keyboard.press('3'); await sleep(250)
    if ((await page.$eval('[data-cmd="stack"]', (el) => el.getAttribute('aria-current')).catch(() => null)) !== 'true') {
      addFailure(current, run, viewport, '1-6 failed from a focused button', 'pressing 3 after clicking whoami did not activate stack')
    }
    // The prompt does not own 1-6: with an empty field the shortcut still runs.
    await prompt.click()
    await page.keyboard.press('4'); await sleep(250)
    if ((await page.$eval('[data-cmd="timeline"]', (el) => el.getAttribute('aria-current')).catch(() => null)) !== 'true') {
      addFailure(current, run, viewport, '1-6 failed from the prompt', 'pressing 4 in the prompt did not activate timeline')
    }
    const promptValue = await page.$eval(SEL.prompt, (el) => el.value).catch(() => null)
    if (promptValue !== '') addFailure(current, run, viewport, 'digit leaked into the prompt', `value ${JSON.stringify(promptValue)}`)

    // With text in the field the same shortcut wins and the text is dropped.
    await page.keyboard.type('pro', { delay: 10 })
    await page.keyboard.press('5'); await sleep(250)
    if ((await page.$eval('[data-cmd="contact"]', (el) => el.getAttribute('aria-current')).catch(() => null)) !== 'true') {
      addFailure(current, run, viewport, '1-6 failed from a filled prompt', 'pressing 5 with text did not activate contact')
    }
    const promptAfterHotkey = await page.$eval(SEL.prompt, (el) => el.value).catch(() => null)
    if (promptAfterHotkey !== '') addFailure(current, run, viewport, 'hotkey did not clear the prompt text', `value ${JSON.stringify(promptAfterHotkey)}`)

    prompt = await page.$(SEL.prompt)
    if (!prompt) { current.skipped = 'prompt missing after hotkey'; return }
    await prompt.click()
    await page.evaluate((selector) => {
      const input = document.querySelector(selector)
      if (input) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })) }
    }, SEL.prompt)
    const before = await countOf(page, SEL.logEntry)
    await page.keyboard.type('whoami', { delay: 10 }); await page.keyboard.press('Enter'); await sleep(150)
    const after = await countOf(page, SEL.logEntry), log = (await textOf(page, SEL.log)) || ''
    if (!(after > before || log.toLowerCase().includes('jaycee'))) addFailure(current, run, viewport, 'whoami produced no visible log entry', `log-entry ${before} -> ${after}; no "Jaycee" in log`)
    await page.keyboard.type('help', { delay: 10 }); await page.keyboard.press('Enter'); await sleep(150)
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await sleep(50)
    const recalled = await page.$eval(SEL.prompt, (el) => el.value).catch(() => null)
    if (!recalled || !/^(whoami|help)$/i.test(recalled.trim())) addFailure(current, run, viewport, 'ArrowUp did not recall history', `prompt value: ${JSON.stringify(recalled)}`)
    await page.keyboard.press('Escape'); await sleep(50)
    const cleared = await page.$eval(SEL.prompt, (el) => el.value).catch(() => null)
    if (cleared !== '') addFailure(current, run, viewport, 'Escape did not clear the prompt', `prompt value: ${JSON.stringify(cleared)}`)

    // Unknown command produces guidance instead of an empty pane.
    await prompt.click().catch(() => {})
    await page.keyboard.type('frobnicate', { delay: 5 }); await page.keyboard.press('Enter'); await sleep(200)
    const unknownText = (await textOf(page, SEL.log)) || ''
    if (!/command not found/i.test(unknownText) || !/help/i.test(unknownText)) addFailure(current, run, viewport, 'unknown command gave no guidance', unknownText.replace(/\s+/g, ' ').slice(0, 140))

    // clear resets the log to a single whoami session.
    await page.keyboard.type('clear', { delay: 5 }); await page.keyboard.press('Enter'); await sleep(200)
    const clearedLog = (await textOf(page, SEL.log)) || ''
    const clearedEntries = await countOf(page, SEL.logEntry)
    if (!/jaycee/i.test(clearedLog)) addFailure(current, run, viewport, 'clear did not reset to whoami', clearedLog.replace(/\s+/g, ' ').slice(0, 140))
    if (clearedEntries !== 1) addFailure(current, run, viewport, 'clear left the wrong log length', `${clearedEntries} [data-testid="log-entry"] after clear`)
    if (/session cleared/i.test(clearedLog)) addFailure(current, run, viewport, 'clear left the old empty-session line', clearedLog.replace(/\s+/g, ' ').slice(0, 140))

    // An unknown route reports a mounted-module error inside the console.
    await page.goto(new URL('nope', baseUrl).href, { waitUntil: 'domcontentloaded', timeout: STEP_TIMEOUT })
    await page.waitForSelector(SEL.app, { visible: true, timeout: APP_TIMEOUT }).catch(() => {})
    if (await page.$(SEL.bootSkip)) await dismissBoot(page)
    await sleep(400)
    const routeText = (await textOf(page, SEL.log)) || ''
    if (!/no module mounted/i.test(routeText)) addFailure(current, run, viewport, 'unknown route showed no error entry', routeText.replace(/\s+/g, ' ').slice(0, 140))
    await checkLayout(page, current, run, viewport)
  })
  run.keyboard = state.skipped
    ? { viewport: viewport.name, ran: false, skipped: state.skipped }
    : { viewport: viewport.name, ran: Boolean(state.ran), skipped: null, state: state.name, checks: state.checks, failures: state.failures.length }
}
async function runViewport(browser, baseUrl, run, config) {
  const viewport = {
    name: config.name, config: { width: config.width, height: config.height, deviceScaleFactor: 1, isMobile: Boolean(config.mobile), hasTouch: Boolean(config.mobile) },
    appFound: false, hooks: null, commands: [], states: [], consoleErrors: [], pageErrors: [], durationMs: 0,
  }
  const bucket = { name: viewport.name, consoleErrors: viewport.consoleErrors, pageErrors: viewport.pageErrors }
  const started = Date.now()
  let page = null
  try {
    page = await browser.newPage()
    page.setDefaultTimeout(STEP_TIMEOUT); page.setDefaultNavigationTimeout(STEP_TIMEOUT)
    await page.setViewport({ width: config.width, height: config.height, deviceScaleFactor: 1, ...(config.mobile ? { isMobile: true, hasTouch: true } : {}) })
    trackErrors(page, run, bucket)
    const bootTest = config.width === 1440 && config.height === 900
    const bootUrl = bootTest ? `${baseUrl}?boot=1` : baseUrl
    await inState(run, viewport, 'app', async (state) => {
      await page.goto(bootUrl, { waitUntil: 'domcontentloaded', timeout: STEP_TIMEOUT })
      try { await page.waitForSelector(SEL.app, { visible: true, timeout: APP_TIMEOUT }); viewport.appFound = true }
      catch (err) {
        addFailure(state, run, viewport, 'app not found', `${SEL.app} not visible within ${APP_TIMEOUT}ms (${err.message})`)
        await snap(page, run, viewport, state, `${viewport.name}-app-missing`); return
      }
      if (bootTest) {
        await inState(run, viewport, 'boot', async (bootState) => {
          const skipVisible = await page.$eval(SEL.bootSkip, (el) => el.getBoundingClientRect().width > 0).catch(() => false)
          if (!skipVisible) addFailure(bootState, run, viewport, 'boot did not run', '?boot=1 produced no visible skip control')
          await snap(page, run, viewport, bootState, `${viewport.name}-boot`)
          await page.keyboard.press('x'); await sleep(250)
          if (await page.$(SEL.bootSkip)) addFailure(bootState, run, viewport, 'boot did not dismiss on keydown', 'skip control is still present after a key press')
          const leaked = await page.$eval(SEL.prompt, (el) => el.value).catch(() => null)
          if (leaked) addFailure(bootState, run, viewport, 'boot keydown leaked into the prompt', JSON.stringify(leaked))
          const bootEntries = await countOf(page, SEL.logEntry)
          if (bootEntries !== 1) addFailure(bootState, run, viewport, 'boot keydown ran a command', `${bootEntries} log entries after boot`)

          // Reboot from the title bar: the overlay replays and, when it ends,
          // the log resets to one whoami entry with no boot replay entry.
          await page.click('[data-cmd="projects"]')
          await sleep(300)
          const rebootHandle = await page.evaluateHandle(() =>
            Array.from(document.querySelectorAll('button')).find((el) => (el.textContent || '').trim().toLowerCase() === 'reboot') ?? null,
          )
          const rebootButton = rebootHandle.asElement()
          if (!rebootButton) {
            addFailure(bootState, run, viewport, 'title-bar reboot button missing', 'no button labelled "reboot"')
          } else {
            await rebootButton.click()
            await page.waitForSelector(SEL.bootSkip, { visible: true, timeout: STEP_TIMEOUT })
            await page.click(SEL.bootSkip)
            await sleep(400)
          }
          const resetEntries = await countOf(page, SEL.logEntry)
          const resetLog = (await textOf(page, SEL.log)) || ''
          if (resetEntries !== 1) addFailure(bootState, run, viewport, 'reboot did not leave one log entry', `${resetEntries} log entries after reboot`)
          if (!/jaycee/i.test(resetLog)) addFailure(bootState, run, viewport, 'reboot did not reset to whoami', resetLog.replace(/\s+/g, ' ').slice(0, 140))
          if (/boot sequence replay/i.test(resetLog)) addFailure(bootState, run, viewport, 'reboot left a boot replay entry', resetLog.replace(/\s+/g, ' ').slice(0, 140))

          // Replay with the command, dismiss with a click, then use the console
          // immediately: the dismissing gesture must not eat the next click.
          await page.click(SEL.prompt)
          await page.keyboard.type('boot'); await page.keyboard.press('Enter'); await sleep(250)
          if (!(await page.$(SEL.bootSkip))) addFailure(bootState, run, viewport, 'boot command did not replay', 'no skip control after `boot`')
          await page.click(SEL.bootSkip)
          await page.click('[data-cmd="projects"]')
          await sleep(350)
          const activeAfterBoot = await page.$eval('[data-cmd="projects"]', (el) => el.getAttribute('aria-current')).catch(() => null)
          if (activeAfterBoot !== 'true') addFailure(bootState, run, viewport, 'click dismissal ate the next command', `projects aria-current=${JSON.stringify(activeAfterBoot)}`)
          await checkLayout(page, bootState, run, viewport)
        })
      } else {
        try { await dismissBoot(page) } catch (err) { addFailure(state, run, viewport, 'boot dismissal failed', err.message) }
      }
      await sleep(400)
      await checkLayout(page, state, run, viewport)
      try { viewport.hooks = await discoverHooks(page) } catch (err) { addFailure(state, run, viewport, 'selector discovery failed', err.message) }
    })
    if (viewport.appFound) {
      await runCommands(page, viewport, run, config)
      await runDossiers(page, viewport, run)
      if (config.width === 1440 && config.height === 900) await runKeyboard(page, baseUrl, viewport, run)
    } else if (config.width === 1440) run.keyboard = { viewport: viewport.name, ran: false, skipped: 'app not found' }
  } catch (err) {
    const state = newState('viewport')
    addFailure(state, run, viewport, 'viewport run crashed', err?.stack || String(err)); state.ok = false; viewport.states.push(state)
  } finally {
    if (page) await page.close().catch(() => {})
    const errors = newState('errors')
    for (const error of viewport.consoleErrors) addFailure(errors, run, viewport, 'console error', error.text)
    for (const error of viewport.pageErrors) addFailure(errors, run, viewport, 'page error', error.text)
    if (errors.failures.length) { errors.ok = false; viewport.states.push(errors) }
    viewport.durationMs = Date.now() - started; viewport.ok = viewport.states.every((state) => state.ok); run.viewports.push(viewport)
  }
}
function printSummary(run) {
  console.log('\nQA summary')
  if (run.viewports.length) {
    console.table(run.viewports.map((v) => ({
      viewport: v.name, app: v.appFound ? 'yes' : 'NO', states: v.states.length, checks: v.states.reduce((n, s) => n + s.checks, 0),
      failures: v.states.reduce((n, s) => n + s.failures.length, 0), shots: v.states.reduce((n, s) => n + s.screenshots.length, 0), console: v.consoleErrors.length, page: v.pageErrors.length,
    })))
  }
  console.log(`checks: ${run.counts.checks} | failures: ${run.counts.failures} | screenshots: ${run.counts.screenshots} | console errors: ${run.consoleErrors.length} | page errors: ${run.pageErrors.length}`)
  console.log(`report: ${rel(path.join(OUT, 'report.json'))}`)
  const first = run.failures[0]
  if (first) { console.log(`\nfirst failure [${first.viewport}/${first.state}]: ${first.message}`); if (first.detail) console.log(`  ${String(first.detail).split('\n')[0]}`) }
  console.log(`\nQA ${run.failures.length ? 'FAIL' : 'PASS'}`)
}
async function main() {
  const run = {
    startedAt: now(), command: 'npm run qa', skipBuild: flags.has('--skip-build'), baseUrl: null, chromePath: null, build: null, viewports: [],
    keyboard: { ran: false, skipped: 'not reached' }, failures: [], screenshots: [], consoleErrors: [], pageErrors: [], counts: { checks: 0, failures: 0, screenshots: 0, consoleErrors: 0, pageErrors: 0 },
  }
  let serverInfo = null, browser = null, fatal = null
  try {
    await fs.rm(OUT, { recursive: true, force: true }); await fs.mkdir(OUT, { recursive: true })
    if (flags.has('--skip-build')) {
      run.build = { run: false, skipped: true }; console.log('[qa] build skipped (--skip-build)')
    } else {
      console.log('[qa] building...'); run.build = await runBuild()
      if (!run.build.ok) {
        console.error(run.build.output); run.failures.push({ viewport: 'build', state: 'build', message: 'build failed', detail: `exit ${run.build.code ?? 'timeout'}` })
        run.counts.failures += 1; throw new Error('build failed')
      }
      console.log(`[qa] build ok (${run.build.durationMs}ms)`)
    }
    if (!existsSync(path.join(DIST, 'index.html'))) throw new Error('dist/index.html is missing')
    serverInfo = await startServer(); run.baseUrl = serverInfo.url
    console.log(`[qa] serving ${rel(DIST)} at ${serverInfo.url}`)
    run.chromePath = resolveChrome(); console.log(`[qa] chrome: ${run.chromePath}`)
    browser = await puppeteer.launch({
      executablePath: run.chromePath, headless: true, args: ['--force-device-scale-factor=1', '--font-render-hinting=none', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check'],
    })
    for (const config of VIEWPORTS) { console.log(`[qa] viewport ${config.name}`); await runViewport(browser, serverInfo.url, run, config) }
  } catch (err) {
    fatal = err
    if (!run.failures.some((failure) => failure.message === 'build failed')) { run.failures.push({ viewport: 'harness', state: 'main', message: 'harness crashed', detail: err?.stack || String(err) }); run.counts.failures += 1 }
    console.error(`[qa] fatal: ${err?.message || err}`)
  } finally {
    if (browser) { await Promise.race([browser.close().catch(() => {}), sleep(5_000)]); if (browser.connected) browser.process()?.kill() }
    if (serverInfo) { await Promise.race([new Promise((resolve) => serverInfo.server.close(resolve)), sleep(3_000)]); serverInfo.server.closeAllConnections?.() }
    run.finishedAt = now(); run.durationMs = Date.parse(run.finishedAt) - Date.parse(run.startedAt)
    run.counts.consoleErrors = run.consoleErrors.length; run.counts.pageErrors = run.pageErrors.length; run.counts.screenshots = run.screenshots.length
    try { await fs.writeFile(path.join(OUT, 'report.json'), JSON.stringify(run, null, 2)) } catch (err) { console.error(`[qa] could not write report: ${err.message}`) }
    printSummary(run)
  }
  process.exitCode = run.failures.length ? 1 : 0
  if (fatal) console.error('[qa] stopped early; see report above')
}
main()
