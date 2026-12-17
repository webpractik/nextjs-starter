import type { MockRequestConfig } from '../../../../src/api/mock-client'

import * as allure from 'allure-js-commons'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type FetchMock = (_input: RequestInfo | URL, _init?: RequestInit) => Promise<Response>
type MockResponseMock = (_config: MockRequestConfig, _scenario?: string) => Promise<Response>

interface BrowserRuntimeCase {
    development: boolean
    expectedBaseUrl: string
    runtimeName: string
}

function stubBrowser(cookie = '') {
    vi.stubGlobal('window', { location: { pathname: '/' } })
    vi.stubGlobal('document', { cookie })
}

describe('runtime-конфигурация Fetch-клиента', () => {
    const getMockResponse = vi.fn<MockResponseMock>()
    const getHeaders = vi.fn<() => Promise<Headers>>()

    beforeEach(() => {
        vi.resetModules()
        vi.stubEnv('BACK_INTERNAL_URL', 'https://internal.example.test')
        vi.stubEnv('MOCK_MODE', 'false')
        vi.stubEnv('NEXT_PUBLIC_BACK_URL', 'https://backend.example.test')
        vi.stubEnv('NEXT_PUBLIC_BFF_PATH', '/bff-api')
        vi.stubEnv('NEXT_PUBLIC_MOCK_MODE', 'false')
        vi.stubEnv('NEXT_RUNTIME', '')
        getMockResponse.mockResolvedValue(
            Response.json({ mocked: true }, { headers: { 'x-mock-mode': 'true' } }),
        )
        getHeaders.mockResolvedValue(new Headers())
        vi.doMock('../../../../src/api/mock-client', () => ({ getMockResponse }))
        vi.doMock('next/headers', () => ({ headers: getHeaders }))
    })

    afterEach(() => {
        vi.doUnmock('#/constants/env')
        vi.doUnmock('next/headers')
        vi.doUnmock('../../../../src/api/mock-client')
        vi.unstubAllEnvs()
        vi.unstubAllGlobals()
        vi.resetModules()
    })

    it('выбирает внутренний URL на сервере, BFF в development и публичный backend в production', async () => {
        await allure.story('Совместимость публичного API при миграции Kubb')
        const { selectApiBaseUrl } = await import('../../../../src/api/client-config')
        const urls = {
            browserDevelopment: '/bff-api',
            browserProduction: 'https://backend.example.test',
            server: 'https://internal.example.test',
        }

        expect(selectApiBaseUrl({ browser: false, development: false, urls })).toBe(urls.server)
        expect(selectApiBaseUrl({ browser: true, development: true, urls })).toBe(
            urls.browserDevelopment,
        )
        expect(selectApiBaseUrl({ browser: true, development: false, urls })).toBe(
            urls.browserProduction,
        )
    })

    it('по умолчанию отправляет credentials и сохраняет нативные Fetch-опции и настройки Next.js', async () => {
        await allure.story('Совместимость публичного API при миграции Kubb')
        const fetchMock = vi.fn<FetchMock>().mockResolvedValue(new Response(null, { status: 204 }))
        vi.stubGlobal('fetch', fetchMock)

        const { apiFetch, createClientConfig } = await import('../../../../src/api/client-config')
        const config = createClientConfig()
        const next = { revalidate: 60, tags: ['pets'] }
        const requestInit: RequestInit = {
            cache: 'force-cache',
            next,
        }

        expect(config.credentials).toBe('include')
        expect(config.baseUrl).toBe('https://internal.example.test')
        expect(config.fetch).toBe(apiFetch)

        await apiFetch('https://internal.example.test/pets', requestInit)

        expect(fetchMock).toHaveBeenCalledWith(
            'https://internal.example.test/pets',
            expect.objectContaining({ cache: 'force-cache', next }),
        )
    })

    it('возвращает мок-ответ для текущего запроса без обращения к backend', async () => {
        await allure.story('Совместимость публичного API при миграции Kubb')
        const { apiFetch } = await import('../../../../src/api/client-config')
        const response = await apiFetch('https://internal.example.test/pets?offset=20', {
            headers: {
                cookie: 'mock-mode=true; mock-scenario=default',
                'x-url': 'https://frontend.example.test/catalog',
            },
            method: 'GET',
        })

        await expect(response.json()).resolves.toStrictEqual({ mocked: true })
        expect(getMockResponse).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'GET',
                url: 'https://internal.example.test/pets?offset=20',
            }),
            'default',
        )
        expect(globalThis.fetch).not.toHaveBeenCalled()
    })

    it('сохраняет заданные fetch, credentials и параметры кеширования', async () => {
        const { createClientConfig } = await import('../../../../src/api/client-config')
        const fetch = vi.fn<FetchMock>()

        expect(createClientConfig({ cache: 'no-store', credentials: 'omit', fetch })).toMatchObject(
            {
                cache: 'no-store',
                credentials: 'omit',
                fetch,
            },
        )
    })

    it.each(['nodejs', 'edge'])(
        'берёт режим и сценарий из заголовков входящего запроса Next.js в %s',
        async (runtime) => {
            vi.stubEnv('NEXT_RUNTIME', runtime)
            getHeaders.mockResolvedValue(
                new Headers({ cookie: 'mock-mode=true; mock-scenario=default' }),
            )
            const { apiFetch } = await import('../../../../src/api/client-config')

            await apiFetch('https://internal.example.test/pets')

            expect(getMockResponse).toHaveBeenCalledWith(
                expect.objectContaining({ url: 'https://internal.example.test/pets' }),
                'default',
            )
        },
    )

    it('вне Next.js не запрашивает заголовки ни для выбора режима, ни для сценария', async () => {
        const backend = new Response(null, { status: 204 })
        vi.mocked(globalThis.fetch).mockResolvedValue(backend)
        const { apiFetch } = await import('../../../../src/api/client-config')

        await expect(apiFetch('/pets')).resolves.toBe(backend)

        await apiFetch('/pets', { headers: { cookie: 'mock-mode=true' } })

        expect(getHeaders).not.toHaveBeenCalled()
        expect(getMockResponse).toHaveBeenCalledWith(expect.anything(), undefined)
    })

    it('при ошибке headers() сервер игнорирует браузерный флаг моков и учитывает cookie запроса', async () => {
        vi.stubEnv('NEXT_RUNTIME', 'nodejs')
        vi.stubEnv('NEXT_PUBLIC_MOCK_MODE', 'true')
        getHeaders.mockRejectedValue(new Error('Нет контекста запроса'))
        const backend = new Response(null, { status: 204 })
        vi.mocked(globalThis.fetch).mockResolvedValue(backend)
        const { apiFetch } = await import('../../../../src/api/client-config')

        await expect(apiFetch('/pets')).resolves.toBe(backend)

        await apiFetch('/pets', { headers: { cookie: 'mock-mode=true' } })

        expect(getMockResponse).toHaveBeenCalledWith(expect.anything(), undefined)
    })

    it.each(['MOCK_MODE', 'NEXT_PUBLIC_MOCK_MODE'])(
        'учитывает булево значение %s из валидированной конфигурации',
        async (flag) => {
            if (flag === 'NEXT_PUBLIC_MOCK_MODE') {
                stubBrowser()
            }

            vi.stubEnv(flag, '1')
            const { apiFetch } = await import('../../../../src/api/client-config')

            const response = await apiFetch('/pets')

            expect(response.headers.get('x-mock-mode')).toBe('true')
        },
    )

    it('учитывает изменение MOCK_MODE на сервере после загрузки конфигурации', async () => {
        const { apiFetch } = await import('../../../../src/api/client-config')
        vi.stubEnv('MOCK_MODE', 'true')

        const response = await apiFetch('/pets')

        expect(response.headers.get('x-mock-mode')).toBe('true')
    })

    it.each([
        ['true', 'false', 'true'],
        [undefined, 'true', 'true'],
        ['false', 'true', null],
    ])(
        'в браузере учитывает NEXT_PUBLIC_MOCK_MODE=%s перед MOCK_MODE=%s',
        async (publicFlag, serverFlag, expectedHeader) => {
            stubBrowser()
            const { apiFetch } = await import('../../../../src/api/client-config')
            vi.stubEnv('NEXT_PUBLIC_MOCK_MODE', publicFlag)
            vi.stubEnv('MOCK_MODE', serverFlag)
            vi.mocked(globalThis.fetch).mockResolvedValue(new Response(null, { status: 204 }))

            const response = await apiFetch('/pets')

            expect(response.headers.get('x-mock-mode')).toBe(expectedHeader)
        },
    )

    it('получает режим и сценарий из cookie браузера, если они не заданы в запросе', async () => {
        stubBrowser('mock-mode=true; mock-scenario=default')
        const { apiFetch } = await import('../../../../src/api/client-config')

        await apiFetch('/pets')

        expect(getMockResponse).toHaveBeenCalledWith(expect.anything(), 'default')
    })

    it('принимает параметры init поверх Request и не заменяет неизвестный сценарий браузерным', async () => {
        stubBrowser('mock-scenario=default')
        const { apiFetch } = await import('../../../../src/api/client-config')
        const request = new Request('https://backend.example.test/pets', {
            headers: { cookie: 'mock-mode=false', 'x-request-id': '123' },
            method: 'POST',
        })

        await apiFetch(request, {
            headers: { cookie: 'mock-mode=true; mock-scenario=unknown' },
            method: 'PATCH',
        })

        expect(getMockResponse).toHaveBeenCalledWith(
            expect.objectContaining({ method: 'PATCH', url: request.url }),
            undefined,
        )

        const headers = new Headers(getMockResponse.mock.calls[0]?.[0].headers)

        expect(headers.get('x-request-id')).toBe('123')
        expect(headers.get('cookie')).toBe('mock-mode=true; mock-scenario=unknown')
    })

    it('без init наследует метод и cookie объекта Request', async () => {
        const { apiFetch } = await import('../../../../src/api/client-config')
        const request = new Request('https://internal.example.test/pets/1', {
            headers: { cookie: 'mock-mode=true; mock-scenario=default' },
            method: 'DELETE',
        })

        await apiFetch(request)

        expect(getMockResponse).toHaveBeenCalledWith(
            expect.objectContaining({ method: 'DELETE', url: request.url }),
            'default',
        )
    })

    it.each([
        ['/bff-api/pets?offset=2', '/pets?offset=2'],
        ['/bff-api', '/'],
        ['/bff-api-v2/pets', '/bff-api-v2/pets'],
    ])('удаляет из %s только полный префикс BFF и сохраняет query', async (input, path) => {
        stubBrowser('mock-mode=true')
        vi.doMock('#/constants/env', () => ({ isDev: true }))
        const { apiFetch } = await import('../../../../src/api/client-config')

        await apiFetch(input)

        expect(getMockResponse).toHaveBeenCalledWith(
            expect.objectContaining({ url: `http://localhost${path}` }),
            undefined,
        )
    })

    it.each<BrowserRuntimeCase>([
        {
            development: true,
            expectedBaseUrl: '/bff-api',
            runtimeName: 'development',
        },
        {
            development: false,
            expectedBaseUrl: 'https://backend.example.test',
            runtimeName: 'production',
        },
    ])('использует browser base URL в $runtimeName', async ({ development, expectedBaseUrl }) => {
        await allure.story('Совместимость публичного API при миграции Kubb')
        vi.doMock('#/constants/env', () => ({ isDev: development }))
        stubBrowser()
        const fetchMock = vi.fn<FetchMock>().mockResolvedValue(Response.json({ ok: true }))
        vi.stubGlobal('fetch', fetchMock)

        const { client } = await import('../../../../src/api/client')
        await client.get({ url: '/pets' })

        expect(fetchMock.mock.calls[0]?.[0]).toBe(`${expectedBaseUrl}/pets`)
    })
})
