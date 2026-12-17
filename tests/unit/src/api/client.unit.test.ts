import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { createClient } from '#/api/client'

function setupClient(response = Response.json({ ok: true })) {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(response)
    const client = createClient({ baseUrl: 'https://api.example.test/v1/', fetch })

    return { client, fetch }
}

describe('методы и настройки HTTP-клиента', () => {
    it.each(['get', 'post', 'put', 'patch', 'delete'] as const)(
        '%s передаёт метод и путь в fetch и возвращает данные ответа',
        async (method) => {
            const { client, fetch } = setupClient()
            const result = await client[method]({ path: { id: 42 }, url: 'pets/{id}' })

            expect(fetch).toHaveBeenCalledWith(
                'https://api.example.test/v1/pets/42',
                expect.objectContaining({ method: method.toUpperCase() }),
            )
            expect(result.data).toStrictEqual({ ok: true })
        },
    )

    it('применяет обновлённые настройки и сохраняет исходный транспорт', async () => {
        const { client, fetch } = setupClient()
        const initial = client.getConfig()
        const updated = client.setConfig({ baseUrl: '/bff', credentials: 'omit' })

        expect(initial.baseUrl).toBe('https://api.example.test/v1/')
        expect(updated).toMatchObject({ baseUrl: '/bff', credentials: 'omit', fetch })

        updated.baseUrl = '/other'
        await client.get({ url: '/pets' })

        expect(fetch).toHaveBeenCalledWith(
            '/bff/pets',
            expect.objectContaining({ credentials: 'omit' }),
        )
    })

    it('передаёт относительный URL без тела и Content-Type при сбросе baseUrl', async () => {
        const { client, fetch } = setupClient()
        await client.get({ baseUrl: undefined, url: '/pets' })

        expect(fetch.mock.calls[0]?.[0]).toBe('/pets')

        const init = fetch.mock.calls[0]?.[1]

        expect(init?.body).toBeUndefined()
        expect(new Headers(init?.headers).has('content-type')).toBe(false)
    })

    it('сериализует null как JSON и выставляет Content-Type по умолчанию', async () => {
        const { client, fetch } = setupClient()
        await client.put({ body: null, url: '/pets/42/owner' })

        const init = fetch.mock.calls[0]?.[1]

        expect(init?.body).toBe('null')
        expect(new Headers(init?.headers).get('content-type')).toBe('application/json')
    })

    it('сохраняет общие заголовки и учитывает приоритет заголовков запроса без учёта регистра', async () => {
        const { client, fetch } = setupClient()
        client.setConfig({ headers: { Accept: 'application/json', 'X-Locale': 'en' } })
        await client.patch({
            body: { name: 'Pixel' },
            headers: { 'Content-Type': 'application/merge-patch+json', 'x-locale': 'ru' },
            url: '/pets/42',
        })

        const headers = new Headers(fetch.mock.calls[0]?.[1]?.headers)

        expect(headers.get('accept')).toBe('application/json')
        expect(headers.get('x-locale')).toBe('ru')
        expect(headers.get('content-type')).toBe('application/merge-patch+json')
    })
})

describe('параметры URL', () => {
    it.each([
        { mode: 'без styles', styles: undefined, expected: 'id=1&id=2' },
        { mode: 'без настроек query', styles: {}, expected: 'id=1&id=2' },
        {
            mode: 'с explode=true',
            styles: { query: { id: { style: 'form', explode: true } } },
            expected: 'id=1&id=2',
        },
        {
            mode: 'с explode=false',
            styles: { query: { id: { style: 'form', explode: false } } },
            expected: 'id=1%2C2',
        },
    ])('сериализует массив $mode', async ({ expected, styles }) => {
        const { client, fetch } = setupClient()
        await client.get({ query: { id: [1, 2] }, styles, url: '/pets' })

        expect(fetch.mock.calls[0]?.[0]).toBe(`https://api.example.test/v1/pets?${expected}`)
    })

    it.each([
        { query: { owner: null, tag: undefined }, suffix: '' },
        { query: { active: false }, suffix: '?active=false' },
        { query: { offset: 0 }, suffix: '?offset=0' },
        { query: { name: '' }, suffix: '?name=' },
    ])('добавляет к URL только заданные параметры из $query', async ({ query, suffix }) => {
        const { client, fetch } = setupClient()
        await client.get({ query, url: '/pets' })

        expect(fetch.mock.calls[0]?.[0]).toBe(`https://api.example.test/v1/pets${suffix}`)
    })

    it.each([undefined, null])(
        'указывает имя отсутствующего path-параметра при id = %s',
        async (id) => {
            const { client, fetch } = setupClient()

            await expect(
                client.get({ path: { petId: id }, throwOnError: true, url: '/pets/{petId}' }),
            ).rejects.toThrow(/petId/)
            expect(fetch).not.toHaveBeenCalled()
        },
    )

    it('отклоняет неподдерживаемый стиль query до отправки запроса', async () => {
        const { client, fetch } = setupClient()

        await expect(
            client.get({
                query: { id: [1, 2] },
                styles: { query: { id: { style: 'pipeDelimited' } } },
                throwOnError: true,
                url: '/pets',
            }),
        ).rejects.toThrow(/pipeDelimited/)
        expect(fetch).not.toHaveBeenCalled()
    })

    it('возвращает ошибку типа параметра для вложенного объекта без отправки запроса', async () => {
        const { client, fetch } = setupClient()
        const result = await client.get({ query: { filter: { tag: 'cat' } }, url: '/pets' })

        expect(result.error).toBeInstanceOf(Error)
        expect(result.error).toHaveProperty(
            'message',
            expect.stringMatching(/strings.*numbers.*booleans/i),
        )
        expect(result.response).toBeUndefined()
        expect(fetch).not.toHaveBeenCalled()
    })
})

describe('обработка ответа', () => {
    it('возвращает результат преобразования схемы успешного ответа', async () => {
        const { client } = setupClient(Response.json('42'))
        const result = await client.get({
            url: '/pets/count',
            validator: { response: z.coerce.number() },
        })

        expect(result.data).toBe(42)
    })

    it('пропускает проверку тела ответа для HTTP 204', async () => {
        const response = new Response(null, { status: 204 })
        const { client } = setupClient(response)
        const result = await client.delete({ url: '/pets/42', validator: { response: z.string() } })

        expect(result.data).toBeUndefined()
        expect(result.error).toBeUndefined()
        expect(result.response).toBe(response)
    })

    it('возвращает исходные данные при отсутствии схемы успешного ответа', async () => {
        const { client } = setupClient()
        const result = await client.get({ url: '/pets', validator: { error: z.string() } })

        expect(result.data).toStrictEqual({ ok: true })
    })

    it('применяет общую схему ошибки независимо от статуса', async () => {
        const response = Response.json({ detail: '  conflict  ' }, { status: 409 })
        const { client } = setupClient(response)
        const result = await client.post({
            url: '/pets',
            validator: { error: z.object({ detail: z.string().trim() }) },
        })

        expect(result.data).toBeUndefined()
        expect(result.error).toStrictEqual({ detail: 'conflict' })
        expect(result.response).toBe(response)
    })

    it('возвращает тело HTTP-ошибки без валидатора и сохраняет ответ', async () => {
        const response = Response.json({ retry: true }, { status: 503 })
        const { client } = setupClient(response)
        const result = await client.get({ url: '/pets' })

        expect(result.error).toStrictEqual({ retry: true })
        expect(result.data).toBeUndefined()
        expect(result.response).toBe(response)
    })

    it('возвращает ошибку транспорта без HTTP-ответа', async () => {
        const { client, fetch } = setupClient()
        const error = new TypeError('Failed to fetch')
        fetch.mockRejectedValue(error)

        const result = await client.get({ url: '/pets' })

        expect(result.error).toBe(error)
        expect(result.response).toBeUndefined()
        await expect(client.get({ throwOnError: true, url: '/pets' })).rejects.toBe(error)
    })
})
