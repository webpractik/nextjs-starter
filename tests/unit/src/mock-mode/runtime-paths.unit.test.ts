import { afterEach, describe, expect, it, vi } from 'vitest'

const configuredPagePaths = ['/catalog', /^\/preview(?:\/|$)/]
const configuredExcludedPagePaths = ['/catalog/private']

async function loadConfiguredRuntime(pagePaths = configuredPagePaths) {
    vi.doMock('../../../../src/mock-mode/config', () => ({
        mockModeExcludedPagePaths: configuredExcludedPagePaths,
        mockModePagePaths: pagePaths,
    }))

    return import('../../../../src/mock-mode/runtime')
}

afterEach(() => {
    vi.doUnmock('../../../../src/mock-mode/config')
    vi.resetModules()
    vi.unstubAllEnvs()
})

describe('активация мок-режима по настроенным путям', () => {
    it('включает мок-режим для точного строкового пути и его вложенных страниц', async () => {
        const { isMockModePagePath } = await loadConfiguredRuntime()

        expect(isMockModePagePath('/catalog')).toBe(true)
        expect(isMockModePagePath('/catalog/')).toBe(true)
        expect(isMockModePagePath('/catalog/pets/42')).toBe(true)
        expect(isMockModePagePath('/catalogue')).toBe(false)
    })

    it('убирает пробелы и завершающие слеши из настроенного пути', async () => {
        const { isMockModePagePath } = await loadConfiguredRuntime(['  /catalog///  '])

        expect(isMockModePagePath('/catalog')).toBe(true)
        expect(isMockModePagePath(' /catalog/pets ')).toBe(true)
    })

    it('включает моки только на главной странице при настройке корневого пути', async () => {
        const { isMockModePagePath } = await loadConfiguredRuntime(['/'])

        expect(isMockModePagePath('/')).toBe(true)
        expect(isMockModePagePath('/catalog')).toBe(false)
        expect(isMockModePagePath('')).toBe(false)
    })

    it.each(['test', 'production'] as const)(
        'учитывает окружение %s при активации моков по пути и cookie браузера',
        async (environment) => {
            vi.stubEnv('NODE_ENV', environment)
            const { isBrowserRuntimeMockModeEnabled } = await loadConfiguredRuntime()
            vi.stubGlobal('window', { location: { pathname: '/catalog' } })
            vi.stubGlobal('document', { cookie: '' })

            expect(isBrowserRuntimeMockModeEnabled()).toBe(environment === 'test')

            vi.stubGlobal('window', { location: { pathname: '/other' } })
            vi.stubGlobal('document', { cookie: 'mock-mode=true' })

            expect(isBrowserRuntimeMockModeEnabled()).toBe(environment === 'test')
        },
    )

    it('отключает мок-режим для исключённого пути и всех его вложенных страниц', async () => {
        const { isMockModePagePath } = await loadConfiguredRuntime()

        expect(isMockModePagePath('/catalog/private')).toBe(false)
        expect(isMockModePagePath('/catalog/private/pet/42')).toBe(false)
    })

    it('включает мок-режим по регулярному выражению и URL из служебного заголовка', async () => {
        const { isMockModePagePath, isRequestMockModeEnabled } = await loadConfiguredRuntime()

        expect(isMockModePagePath('/preview/pet/42')).toBe(true)
        expect(
            isRequestMockModeEnabled({
                'x-url': 'https://frontend.example.test/preview/pet/42?mode=compact',
            }),
        ).toBe(true)
    })
})
