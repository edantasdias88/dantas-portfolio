export type ServiceKey = 'products' | 'websites' | 'brands' | 'audit' | 'designSystems' | 'frontend'
/** Serviços com conteúdo expandido no accordion da Home. */
export type AccordionServiceKey = Extract<ServiceKey, 'products' | 'websites' | 'brands' | 'audit'>

export type Service =
  | { key: AccordionServiceKey; media: 'iruas' | 'websites' | 'brands' | 'audit' }
  | { key: Exclude<ServiceKey, AccordionServiceKey>; media?: undefined }

/** Serviços exibidos no accordion da Home (Figma: 4 itens). */
export const services: Service[] = [
  { key: 'products', media: 'iruas' },
  { key: 'websites', media: 'websites' },
  { key: 'brands', media: 'brands' },
  { key: 'audit', media: 'audit' },
]

/** Additional services available when linked directly from About. */
export const linkedServices: Service[] = [{ key: 'designSystems' }, { key: 'frontend' }]

export function serviceHref(key: ServiceKey) {
  return `/?servico=${key}#servicos`
}

/** Todas as áreas de atuação (inclui as que não aparecem no accordion). */
export const areas: ServiceKey[] = ['products', 'websites', 'brands', 'audit', 'designSystems', 'frontend']
