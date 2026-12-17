import type { ProxyFn } from '#/proxy/chain'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'
import { NextRequest, NextResponse } from 'next/server'

import { chainProxy } from '#/proxy/chain'

const stage = fc.constantFrom('sync', 'async', 'stop')

it.prop([fc.array(stage, { maxLength: 12 })])(
    'передаёт новый ответ по цепочке в исходном порядке и останавливается на первом обычном Response',
    async (stages) => {
        let calls = 0
        const proxies = stages.map<ProxyFn>((kind) => (_request, previous): ReturnType<ProxyFn> => {
            calls++

            if (kind === 'stop') {
                return new Response(null, { headers: previous.headers, status: 403 })
            }

            const next = NextResponse.next({ headers: previous.headers })
            next.headers.append('x-stages', kind)
            return kind === 'async' ? Promise.resolve(next) : next
        })

        const response = await chainProxy(proxies)(new NextRequest('https://frontend.example.test'))
        const stop = stages.indexOf('stop')
        const completed = stop === -1 ? stages : stages.slice(0, stop)

        return (
            calls === (stop === -1 ? stages.length : stop + 1) &&
            response.status === (stop === -1 ? 200 : 403) &&
            response.headers.get('x-stages') === (completed.join(', ') || null)
        )
    },
)
