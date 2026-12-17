import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'
import { NextRequest, NextResponse } from 'next/server'

import { injectHeaders } from '#/proxy/inject-headers'

const headers = fc.dictionary(
    fc.stringMatching(/^x-test-[a-z0-9]+$/),
    fc.stringMatching(/^[\w.-]*$/),
    {
        minKeys: 1,
        maxKeys: 5,
    },
)

it.prop([headers, fc.string({ unit: 'binary' })])(
    'заменяет подставленный x-url, сохраняет остальные заголовки и не меняет исходный запрос',
    async (entries, search) => {
        const url = new URL('https://frontend.example.test/items')
        url.searchParams.set('q', search)
        const request = new NextRequest(url, { headers: { ...entries, 'x-url': 'forged' } })
        const response = await injectHeaders(request, NextResponse.next())

        return (
            request.headers.get('x-url') === 'forged' &&
            response.headers.get('x-middleware-request-x-url') === request.url &&
            Object.entries(entries).every(
                ([name, value]) => response.headers.get(`x-middleware-request-${name}`) === value,
            )
        )
    },
)
