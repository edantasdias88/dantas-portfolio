import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const photoPath = process.argv[2] ? resolve(process.argv[2]) : join(root, 'public/images/edilson-portrait.jpg')
const outputPath = process.argv[3] ? resolve(process.argv[3]) : join(root, 'public/images/portfolio-social-v1.jpg')
const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const asset = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`

const tokens = readFileSync(join(root, 'src/styles/themes.scss'), 'utf8')
const darkTheme = tokens.split("[data-theme='dark'] {")[1].split('\n}')[0]
const background = darkTheme.match(/--background-base:\s*(#[\da-f]+);/i)[1]
const foreground = darkTheme.match(/--content-primary:\s*(#[\da-f]+);/i)[1]
const logo = readFileSync(join(root, 'src/assets/images/logo-wordmark.svg'), 'utf8')
  .replaceAll('fill="#070A0F"', `fill="${foreground}"`)
const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`
const fontSrc = asset(join(root, 'src/assets/fonts/Satoshi-Medium.woff2'), 'font/woff2')
const photoSrc = asset(photoPath, /\.png$/i.test(photoPath) ? 'image/png' : 'image/jpeg')
const draft = mkdtempSync(join(tmpdir(), 'dantas-social-'))

try {
  const html = join(draft, 'preview.html')
  const png = join(draft, 'preview.png')
  writeFileSync(html, `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Portfolio social preview</title>
<style>
  @font-face { font-family: Satoshi; src: url("${fontSrc}") format("woff2"); font-weight: 500; }
  * { box-sizing: border-box; }
  body {
    margin: 0; width: 1200px; height: 630px; overflow: hidden;
    background: ${background}; color: ${foreground}; font: 500 58px/1.01 Satoshi, sans-serif;
    display: grid; grid-template-columns: 1fr 470px; align-items: center; gap: 48px;
    padding: 48px 52px 48px 72px;
  }
  .logo { display: block; width: 360px; height: auto; margin-bottom: 50px; }
  p { margin: 0; letter-spacing: -2px; }
  .photo { width: 100%; height: 534px; object-fit: cover; object-position: 56% 37%; border-radius: 24px; }
</style>
<div><img class="logo" src="${logoSrc}" alt="Edilson Dantas"><p>Product Designer<br>&amp; Design Systems</p></div>
<img class="photo" src="${photoSrc}" alt="">
</html>`)

  execFileSync(chrome, [
    '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=1500',
    `--user-data-dir=${join(draft, 'chrome')}`, `--screenshot=${png}`, pathToFileURL(html).href,
  ], { stdio: 'ignore' })
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '87', png, '--out', outputPath], { stdio: 'inherit' })
} finally {
  rmSync(draft, { recursive: true, force: true })
}
