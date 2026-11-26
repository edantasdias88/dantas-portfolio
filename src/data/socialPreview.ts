export const socialPreview = {
  origin: 'https://edantasdias88.github.io',
  type: 'website',
  siteName: 'Edilson Dantas',
  title: 'Edilson Dantas — Product Designer',
  description: 'Estratégia, design e tecnologia para transformar ideias em experiências digitais.',
  locale: 'pt_BR',
  card: 'summary_large_image',
  image: {
    path: 'images/portfolio-social-v1.jpg',
    type: 'image/jpeg',
    width: '1200',
    height: '630',
    alt: 'Edilson Dantas — Product Designer & Design Systems.',
  },
} as const

export function getPublicOrigin(value?: string) {
  try {
    const url = new URL(value?.trim() ?? '')
    const local = /(?:^|\.)(?:localhost|local)$/.test(url.hostname)
      || url.hostname === '127.0.0.1' || url.hostname === '[::1]'
    if (url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password && !local) {
      return url.origin
    }
  } catch {
    // The GitHub Pages origin is the default for builds without an override.
  }
  return socialPreview.origin
}

export function socialTags(url: string, imageUrl: string, {
  title = socialPreview.title,
  description = socialPreview.description,
}: { title?: string; description?: string } = {}) {
  return [
    ['property', 'og:type', socialPreview.type],
    ['property', 'og:site_name', socialPreview.siteName],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:locale', socialPreview.locale],
    ['property', 'og:url', url],
    ['property', 'og:image', imageUrl],
    ['property', 'og:image:type', socialPreview.image.type],
    ['property', 'og:image:width', socialPreview.image.width],
    ['property', 'og:image:height', socialPreview.image.height],
    ['property', 'og:image:alt', socialPreview.image.alt],
    ['name', 'twitter:card', socialPreview.card],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', imageUrl],
    ['name', 'twitter:image:alt', socialPreview.image.alt],
  ] as const
}
