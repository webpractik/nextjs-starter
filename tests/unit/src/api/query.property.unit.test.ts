import { deepStrictEqual, ok, strictEqual } from 'node:assert/strict'

import { it } from '@fast-check/vitest'
import { QueryClient } from '@tanstack/react-query'
import * as fc from 'fast-check'

import { PetStatus } from '#/api'
import { createClient } from '#/api/client'
import { fakePetPage } from '#/api/mocks'
import { findPetsByStatusInfiniteOptions } from '#/api/query'

const statuses = fc.array(fc.constantFrom(...Object.values(PetStatus)), { maxLength: 6 })

it.prop([statuses, fc.integer({ min: 1, max: 100 }), fc.nat({ max: 10_000 })])(
    'заменяет исходный offset на pageParam, сохраняя фильтры, лимит и исходный объект',
    async (status, limit, pageParam) => {
        const query = { status: [...status], limit, offset: pageParam + 1 }
        const requests: URLSearchParams[] = []
        const client = createClient({
            baseUrl: 'https://api.example.test',
            fetch: async (input) => {
                requests.push(new URL(input instanceof Request ? input.url : input).searchParams)
                return Response.json(
                    fakePetPage({}, { items: [], limit, offset: pageParam, total: 0 }),
                )
            },
        })
        const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

        try {
            await queryClient.infiniteQuery({
                ...findPetsByStatusInfiniteOptions({ client, query }),
                initialPageParam: pageParam,
            })

            strictEqual(requests.length, 1)
            const [params] = requests
            ok(params)
            deepStrictEqual(params.getAll('status'), status)
            deepStrictEqual(params.getAll('limit'), [String(limit)])
            deepStrictEqual(params.getAll('offset'), [String(pageParam)])
            deepStrictEqual(query, { status, limit, offset: pageParam + 1 })
        } finally {
            queryClient.clear()
        }
    },
)
