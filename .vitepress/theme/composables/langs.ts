import { computed, type ComputedRef } from 'vue'
import { useData } from 'vitepress'
import { resolveLocalePath } from '../../i18n/route-map'

export interface UseLangsOptions {
  correspondingLink?: boolean
}

export interface LocaleLink {
  text: string
  link: string
}

export interface CurrentLang {
  label: string | undefined
  link: string
}

export interface UseLangsResult {
  localeLinks: ComputedRef<LocaleLink[]>
  currentLang: ComputedRef<CurrentLang>
}

const EXTERNAL_URL_RE = /^(?:[a-z]+:|\/\/)/i

function ensureStartingSlash(path: string): string {
  if (!path || EXTERNAL_URL_RE.test(path)) {
    return path
  }
  return path.startsWith('/') ? path : `/${path}`
}

export function useLangs({
  correspondingLink = false,
}: UseLangsOptions = {}): UseLangsResult {
  const { site, localeIndex, page, theme } = useData()

  const currentLang = computed<CurrentLang>(() => {
    const activeLocale = site.value.locales?.[localeIndex.value]
    const fallbackLink =
      localeIndex.value === 'root' ? '/' : `/${localeIndex.value}/`

    return {
      label: activeLocale?.label,
      link: ensureStartingSlash(activeLocale?.link || fallbackLink),
    }
  })

  const localeLinks = computed<LocaleLink[]>(() => {
    const locales = site.value.locales || {}
    const shouldResolveCorresponding =
      !page.value?.isNotFound &&
      theme.value?.i18nRouting !== false &&
      correspondingLink

    return Object.entries(locales).flatMap(([key, value]) => {
      if (currentLang.value.label === value.label) {
        return []
      }

      const targetLocale = key === 'root' ? 'root' : 'en'
      const fallbackLink = ensureStartingSlash(
        value.link || (key === 'root' ? '/' : `/${key}/`)
      )

      const link = shouldResolveCorresponding
        ? ensureStartingSlash(
            resolveLocalePath(
              page.value.relativePath,
              targetLocale,
              !!site.value.cleanUrls
            )
          )
        : fallbackLink

      return {
        text: value.label,
        link,
      }
    })
  })

  return { localeLinks, currentLang }
}
