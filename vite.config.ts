import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { caaCasePath, caaCaseSlug, legacyCaaCasePath } from './src/data/caaRoutes.ts'
import { getPublicOrigin, socialPreview, socialTags } from './src/data/socialPreview.ts'

interface SeoRoute {
  path: string
  title: string
  description: string
  workName?: string
  customSocial?: boolean
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!)
}

function setMeta(html: string, key: string, attribute: 'name' | 'property', content: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*\\/?\\s*>`, 'i')
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`)
}

function setCanonical(html: string, url: string) {
  const tag = `<link rel="canonical" href="${escapeHtml(url)}" />`
  const pattern = /<link\s+rel=["']canonical["'][^>]*\/?\s*>/i
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`)
}

function removeMeta(html: string, key: string, attribute: 'name' | 'property') {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return html.replace(new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*\\/?\\s*>`, 'i'), '')
}

function routeUrl(origin: string, basePath: string, route: string) {
  const routePath = route === '/' ? '' : `${route.replace(/^\/+|\/+$/g, '')}/`
  return new URL(`${basePath}${routePath}`, `${origin}/`).toString()
}

function jsonLd(entry: SeoRoute, homeUrl: string, canonicalUrl: string, locale: Record<string, any>) {
  const personId = `${homeUrl}#person`
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Person',
      '@id': personId,
      name: locale.meta.siteName,
      jobTitle: locale.meta.personJobTitle,
      url: homeUrl,
    },
    {
      '@type': 'WebSite',
      '@id': `${homeUrl}#website`,
      url: homeUrl,
      name: locale.meta.siteName,
      publisher: { '@id': personId },
      inLanguage: ['pt-BR', 'en'],
    },
  ]

  if (entry.workName) {
    graph.push({
      '@type': 'CreativeWork',
      name: entry.workName,
      description: entry.description,
      url: canonicalUrl,
      inLanguage: 'pt-BR',
      creator: { '@id': personId },
    })
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

function seoBuildPlugin(root: string, basePath: string, configuredSiteUrl: string): Plugin {
  return {
    name: 'portfolio-route-seo',
    apply: 'build',
    async closeBundle() {
      const publicOrigin = getPublicOrigin(configuredSiteUrl)
      const distPath = path.resolve(root, 'dist')
      const template = await readFile(path.join(distPath, 'index.html'), 'utf8')
      const pt = JSON.parse(await readFile(path.resolve(root, 'src/locales/pt-BR/translation.json'), 'utf8'))
      const meta = pt.meta
      const projects = pt.projects.items
      const routes: SeoRoute[] = [
        { path: '/', title: meta.home.title, description: meta.home.description },
        { path: '/projetos', title: meta.projects.title, description: meta.projects.description },
        { path: '/sobre-mim', title: meta.about.title, description: meta.about.description },
        { path: '/cv', title: meta.cv.title, description: meta.cv.description, customSocial: true },
        { path: '/contato', title: meta.contact.title, description: meta.contact.description },
        ...[
          ['caa', caaCaseSlug],
          ['iruas', 'iruas'],
          ['dantasDs', 'dantas-ds'],
        ].map(([key, slug]) => {
          const project = projects[key]
          const titleText = (key === 'iruas' ? pt.case.iruasCase.hero.title : project.title).replace(/\s+/g, ' ')
          return {
            path: `/case/${slug}`,
            title: `${project.name} — ${titleText}`,
            description: meta.cases[key],
            workName: `${project.name} — ${titleText}`,
            customSocial: key === 'iruas',
          }
        }),
      ]

      const imageUrl = new URL(`${basePath}${socialPreview.image.path}`, publicOrigin).toString()
      const makeHtml = (entry: SeoRoute) => {
        let html = template
        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`)
        html = setMeta(html, 'description', 'name', entry.description)
        const canonicalUrl = routeUrl(publicOrigin, basePath, entry.path)
        const homeUrl = routeUrl(publicOrigin, basePath, '/')
        html = setCanonical(html, canonicalUrl)
        for (const [attribute, key, value] of socialTags(canonicalUrl, imageUrl, entry.customSocial ? entry : undefined)) {
          html = setMeta(html, key, attribute, value)
        }
        const script = `<script id="portfolio-seo-jsonld" type="application/ld+json">${jsonLd(entry, homeUrl, canonicalUrl, pt)}</script>`
        const scriptPattern = /<script id="portfolio-seo-jsonld"[^>]*>[\s\S]*?<\/script>/i
        html = scriptPattern.test(html) ? html.replace(scriptPattern, script) : html.replace('</head>', `  ${script}\n  </head>`)

        return html
      }

      await writeFile(path.join(distPath, 'index.html'), makeHtml(routes[0]))
      for (const entry of routes.slice(1)) {
        const target = path.resolve(distPath, ...entry.path.slice(1).split('/'), 'index.html')
        await mkdir(path.dirname(target), { recursive: true })
        await writeFile(target, makeHtml(entry))
      }

      // GitHub Pages serves directory indexes and has no server-side redirect rules.
      const legacyDirectory = path.join(distPath, legacyCaaCasePath.slice(1))
      const redirectPath = `${basePath}${caaCasePath.slice(1)}/`
      const redirectHref = escapeHtml(redirectPath)
      const redirectScriptPath = JSON.stringify(redirectPath).replace(/</g, '\\u003c')
      const redirectCanonical = escapeHtml(routeUrl(publicOrigin, basePath, caaCasePath))
      await mkdir(legacyDirectory, { recursive: true })
      await writeFile(path.join(legacyDirectory, 'index.html'), `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Compre Alugue Agora</title>
  <link rel="canonical" href="${redirectCanonical}">
  <script>location.replace(${redirectScriptPath} + location.search + location.hash)</script>
  <noscript><meta http-equiv="refresh" content="0; url=${redirectHref}"></noscript>
</head>
<body><a href="${redirectHref}">Compre Alugue Agora</a></body>
</html>
`)

      let notFoundHtml = setMeta(makeHtml({
        path: '/404',
        title: meta.notFound.title,
        description: meta.notFound.description,
      }), 'robots', 'name', 'noindex,follow')
      notFoundHtml = notFoundHtml.replace(/<link\s+rel=["']canonical["'][^>]*\/?\s*>/i, '')
      notFoundHtml = removeMeta(notFoundHtml, 'og:url', 'property')
      notFoundHtml = notFoundHtml.replace(/<script id="portfolio-seo-jsonld"[^>]*>[\s\S]*?<\/script>/i, '')
      await writeFile(path.join(distPath, '404.html'), notFoundHtml)

      const robotsPath = path.join(distPath, 'robots.txt')
      let robots = await readFile(robotsPath, 'utf8').catch(() => 'User-agent: *\nAllow: /\n')
      robots = robots.replace(/^Sitemap:\s*.*(?:\r?\n)?/gim, '').trimEnd()
      const sitemapUrl = `${publicOrigin}${basePath}sitemap.xml`
      robots = `${robots}\n\nSitemap: ${sitemapUrl}\n`
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...routes.map((entry) => `  <url><loc>${escapeHtml(routeUrl(publicOrigin, basePath, entry.path))}</loc></url>`),
        '</urlset>',
        '',
      ].join('\n')
      await writeFile(path.join(distPath, 'sitemap.xml'), sitemap)
      await writeFile(robotsPath, `${robots}\n`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const root = process.cwd()
  const env = loadEnv(mode, root, 'VITE_')
  const base = env.VITE_BASE_PATH || '/dantas-portfolio/'
  const basePath = base.startsWith('/') ? base : `/${base}`
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`

  return {
    base: normalizedBase,
    plugins: [
      react(),
      seoBuildPlugin(root, normalizedBase, env.VITE_SITE_URL ?? ''),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    css: {
      preprocessorOptions: {
        scss: { loadPaths: [fileURLToPath(new URL('./src', import.meta.url))] },
      },
    },
  }
})
