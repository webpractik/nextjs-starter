import { isDeepStrictEqual } from 'node:util'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { parseContractDocument } from '#/api/generators/contract'
import { collectMockRoutes } from '#/api/generators/mock-routes'

const routeOrder = fc.shuffledSubarray(['static', 'dynamic', 'nested'] as const, {
    minLength: 3,
    maxLength: 3,
})

it.prop([fc.stringMatching(/^[a-z][a-z0-9]{0,10}$/), routeOrder])(
    'ставит пересекающиеся маршруты с меньшим числом параметров раньше при любом порядке путей',
    (prefix, order) => {
        const pathByKind = {
            static: `/${prefix}/x/y`,
            dynamic: `/${prefix}/{resourceId}/y`,
            nested: `/${prefix}/{resourceId}/{childId}`,
        }
        const paths = Object.fromEntries(
            order.map((kind) => [
                pathByKind[kind],
                {
                    get: {
                        operationId: kind,
                        summary: 'Читает ресурс',
                        tags: ['resources'],
                        responses: { 200: { description: 'OK' } },
                    },
                },
            ]),
        )
        const routes = collectMockRoutes(
            parseContractDocument({ openapi: '3.2.0', paths }),
            new Set(),
        )

        return isDeepStrictEqual(
            routes.map((route) => route.path),
            [pathByKind.static, pathByKind.dynamic, pathByKind.nested],
        )
    },
)

const statusesByClass = fc.record({
    success: fc.integer({ min: 200, max: 299 }),
    redirect: fc.integer({ min: 300, max: 399 }),
    clientError: fc.integer({ min: 400, max: 499 }),
    serverError: fc.integer({ min: 500, max: 599 }),
})
const responseOrder = fc.shuffledSubarray(
    ['success', 'redirect', 'clientError', 'serverError'] as const,
    { minLength: 4, maxLength: 4 },
)

it.prop([statusesByClass, responseOrder])(
    'выбирает ответ 2xx, затем 3xx или 200 по умолчанию при любом порядке статусов',
    (byClass, order) => {
        const { redirect, success } = byClass
        const orderedStatuses = order.map((responseClass) => byClass[responseClass])
        const withoutSuccess = orderedStatuses.filter((status) => status !== success)
        const cases = [
            { expected: success, statuses: orderedStatuses },
            { expected: redirect, statuses: withoutSuccess },
            { expected: 200, statuses: withoutSuccess.filter((status) => status !== redirect) },
        ]

        return cases.every(({ expected, statuses }) => {
            const [route] = collectMockRoutes(
                {
                    openapi: '3.2.0',
                    operations: [
                        {
                            method: 'get',
                            operationId: 'getResource',
                            path: '/resources',
                            pathParameters: [],
                            responses: statuses.map((status) => ({ status, hasBody: false })),
                            tags: ['resources'],
                        },
                    ],
                },
                new Set(),
            )

            return route?.status === expected
        })
    },
)
