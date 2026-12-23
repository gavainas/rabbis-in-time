// Run after python3 build.py. Optional arguments: Leon.html and screenshot directory.
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const file = path.resolve(process.argv[2] || 'Leon.html')
const output = process.argv[3]
const executablePath = process.env.CHROMIUM ||
  (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)

async function run() {
  const browser = await chromium.launch({ executablePath })
  try {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    // Observe the visible labels on each frame without modifying game state.
    await page.addInitScript(() => {
      const ctx = CanvasRenderingContext2D.prototype
      const draw = ctx.fillText
      window.labels = []
      ctx.fillText = function (text, ...args) {
        if (text === 'ELEGÍ TU RABINO' || text === 'MUELLE DEL NILO') window.labels = []
        window.labels.push(text)
        return draw.call(this, text, ...args)
      }
    })
    await page.route('https://game.test/Leon.html', route =>
      route.fulfill({ path: file, contentType: 'text/html' }))
    await page.goto('https://game.test/Leon.html', { timeout: 60000 })
    async function expect(...texts) {
      await page.waitForFunction(list => list.every(s => window.labels.includes(s)), texts,
        { timeout: texts.includes('CAÍSTE EN EGIPTO') ? 120000 : 10000 })
        .catch(() => { throw Error('No apareció ' + texts.join(', ')) })
      console.log('OK', ...texts)
    }
    async function capture(name) {
      if (!output) return
      fs.mkdirSync(output, { recursive: true })
      await page.screenshot({ path: path.join(output, name + '.jpg'), quality: 85 })
    }
    await expect('ELEGÍ TU RABINO')
    const box = await page.locator('canvas').last().boundingBox()
    const tap = (x, y) => page.touchscreen.tap(box.x + box.width*x/1280, box.y + box.height*y/720)
    const press = key => page.keyboard.press(key)
    const pause = () => page.getByText('Pausa', { exact: true }).tap()
    const playing = () => page.waitForFunction(() =>
      window.labels.includes('J1   SHLOMI') && !window.labels.includes('PAUSA') &&
      !window.labels.includes('CAÍSTE EN EGIPTO'), null, { timeout: 5000 })
    await tap(892, 300)
    await tap(400, 587)
    await playing()
    await pause()
    await expect('PAUSA', 'Tocá para seguir')
    await capture('EG-02-pausa')
    await tap(640, 350)
    await playing()
    await press('Escape')
    await expect('PAUSA', 'Enter para seguir')
    await press('Enter')
    await playing()
    await page.getByText('Golpe', { exact: true }).tap()
    // Let the guards win naturally, then retry with touch and keyboard.
    await expect('CAÍSTE EN EGIPTO', 'Tocá para reintentar   •   Reiniciar para elegir')
    await capture('EG-02-derrota')
    await tap(640, 350)
    await playing()
    await press('z')
    await expect('CAÍSTE EN EGIPTO', 'Enter para reintentar   •   R para elegir')
    await press('Enter')
    await playing()
    await press('r')
    await expect('ELEGÍ TU RABINO')
    await press('ArrowRight')
    await press('2')
    await expect('J1   BÓREM', 'J2   SHLOMI')
    await pause()
    await expect('PAUSA', 'Tocá para seguir')
    await press('Enter')
    await page.waitForFunction(() => window.labels.includes('J2   SHLOMI') &&
      !window.labels.includes('PAUSA'))
    if (errors.length) throw Error(errors.join('\n'))
    console.log('OK · pausa, reintento y cooperativo')
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
