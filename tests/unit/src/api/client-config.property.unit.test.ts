import type { MockRequestConfig } from '#/api/mock-client'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'
import { vi } from 'vitest'

import { apiFetch } from '#/api/client-config'

vi.mock('#/env/server', () => ({
    serverEnvironment: { BACK_INTERNAL_URL: 'https://api.example.test/v1', MOCK_MODE: true },
}))
vi.mock('#/api/mock-client', () => ({
    getMockResponse: ({ url }: MockRequestConfig) => new Response(url),
}))

const segment = fc.stringMatching(/^[a-z0-9_-]+$/)

it.prop([segment, fc.array(segment), fc.string({ unit: 'binary' })])(
    'убирает из URL мока только полный префикс API и сохраняет вложенный путь и query',
    async (suffix, segments, search) => {
        const path = segments.map((part) => `/${part}`).join('')
        const query = new URLSearchParams({ q: search }).toString()
        const url = `https://api.example.test/v1${path}?${query}`
        const similar = `https://api.example.test/v1${suffix}${path}?${query}`
        const stripped = await apiFetch(url)
        const unchanged = await apiFetch(similar)

        return (
            (await stripped.text()) === `https://api.example.test${path || '/'}?${query}` &&
            (await unchanged.text()) === similar
        )
    },
)
