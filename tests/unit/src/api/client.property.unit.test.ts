import type { RequestOptions } from '#/api/client'

import { deepStrictEqual, ok, rejects, strictEqual } from 'node:assert/strict'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { createClient } from '#/api/client'

const unicodeText = fc.string({ unit: 'binary', maxLength: 24 })
const queryValue = fc.oneof(unicodeText, fc.integer(), fc.boolean())
const headerValue = fc.stringMatching(/^[a-z0-9]{0,16}$/)

async function captureRequest(options: RequestOptions, defaultHeaders?: HeadersInit) {
    let request: Request | undefined
    const client = createClient({
        baseUrl: 'https://api.example.test/v1/',
        headers: defaultHeaders,
        fetch: async (input, init) => {
            request = new Request(input, init)
            return new Response(null, { status: 204 })
        },
    })

    const { error } = await client(options)

    strictEqual(error, undefined)
    ok(request)
    return request
}

it.prop([unicodeText, unicodeText])(
    'сохраняет Unicode и зарезервированные символы внутри path и query',
    async (first, second) => {
        const petId = `пёс/${first}?#%`
        const photoId = `фото/${second}?#%`
        const queryKey = `поиск[${first}]&=`
        const queryText = `🐕 ${second}+#%&=`
        const request = await captureRequest({
            method: 'GET',
            url: '/pets/{petId}/photos/{photoId}',
            path: { petId, photoId },
            query: { [queryKey]: queryText },
        })
        const url = new URL(request.url)

        strictEqual(url.origin, 'https://api.example.test')
        strictEqual(url.hash, '')
        deepStrictEqual(
            url.pathname.split('/').map((segment) => decodeURIComponent(segment)),
            ['', 'v1', 'pets', petId, 'photos', photoId],
        )
        deepStrictEqual([...url.searchParams], [[queryKey, queryText]])
    },
)

it.prop([queryValue, fc.array(queryValue, { minLength: 1, maxLength: 8 })])(
    'сохраняет порядок и повторы в массиве query и пропускает null и undefined',
    async (repeated, values) => {
        const filters = [repeated, ...values, repeated]
        const request = await captureRequest({
            method: 'GET',
            url: '/pets',
            query: { filters, count: 0, active: false, search: '', nil: null, unset: undefined },
        })
        const params = new URL(request.url).searchParams

        deepStrictEqual(params.getAll('filters'), filters.map(String))
        strictEqual(params.get('count'), '0')
        strictEqual(params.get('active'), 'false')
        strictEqual(params.get('search'), '')
        strictEqual(params.has('nil'), false)
        strictEqual(params.has('unset'), false)
    },
)

it.prop([fc.array(fc.integer(), { minLength: 2, maxLength: 8 })])(
    'передаёт массив одним значением для form с explode: false',
    async (ids) => {
        const request = await captureRequest({
            method: 'GET',
            url: '/pets',
            query: { ids },
            styles: { query: { ids: { style: 'form', explode: false } } },
        })

        deepStrictEqual(new URL(request.url).searchParams.getAll('ids'), [ids.join(',')])
    },
)

it.prop([fc.stringMatching(/^[a-z][a-z0-9-]{0,16}$/), headerValue, headerValue])(
    'заменяет заголовок без учёта регистра и сохраняет остальные заголовки',
    async (suffix, defaultValue, requestValue) => {
        const name = `x-client-test-${suffix}`
        const request = await captureRequest(
            {
                method: 'GET',
                url: '/pets',
                headers: [[name.toUpperCase(), `request-${requestValue}`]],
            },
            { [name]: `default-${defaultValue}`, 'x-client-default': defaultValue },
        )

        strictEqual(request.headers.get(name), `request-${requestValue}`)
        strictEqual(request.headers.get('x-client-default'), defaultValue)
    },
)

it.prop([fc.json({ maxDepth: 3, stringUnit: 'binary' })])(
    'сохраняет JSON body и добавляет Content-Type',
    async (json) => {
        const body: unknown = JSON.parse(json)
        const request = await captureRequest({ method: 'POST', url: '/pets', body })

        strictEqual(request.headers.get('content-type'), 'application/json')
        deepStrictEqual(await request.json(), body)
    },
)

it.prop([fc.integer({ min: 400, max: 599 }), unicodeText])(
    'возвращает и выбрасывает одну и ту же обработанную ошибку для HTTP-статуса',
    async (status, message) => {
        const client = createClient({ fetch: async () => Response.json({ message }, { status }) })
        const options = {
            url: '/pets',
            validator: { error: { [status]: { parse: (body: unknown) => ({ status, body }) } } },
        }
        const result = await client.get(options)
        const expected = { status, body: { message } }

        strictEqual(result.data, undefined)
        strictEqual(result.response?.status, status)
        deepStrictEqual(result.error, expected)
        await rejects(client.get({ ...options, throwOnError: true }), expected)
    },
)
