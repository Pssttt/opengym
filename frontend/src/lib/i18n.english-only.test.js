// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

it('keeps a previously translated profile in English in the fork build', async () => {
  vi.stubEnv('VITE_ENGLISH_ONLY', '1')
  const { setLang, ENGLISH_ONLY } = await import('./i18n.js')
  const { getLang } = await import('./i18n-core.js')
  expect(ENGLISH_ONLY).toBe(true)
  await setLang('fr')
  expect(getLang()).toBe('en')
  expect(document.documentElement.lang).toBe('en')
})
