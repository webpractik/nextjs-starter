import { strictEqual } from 'node:assert/strict'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { getMockResponse } from '#/api/mock-client'

it.prop([
    fc.mixedCase(fc.constant('delete')),
    fc.stringMatching(/^[\w-]{1,20}$/),
    fc.integer({ min: 0, max: 4 }),
])(
    'находит сгенерированный мок в абсолютном и относительном URL после нормализации',
    async (method, petId, trailingSlashes) => {
        const path = `/pets/${petId}${'/'.repeat(trailingSlashes)}?audit=true#history`

        for (const url of [path, `https://api.example.test${path}`]) {
            const response = await getMockResponse({ method, url })

            strictEqual(response.status, 204)
            strictEqual(response.headers.get('x-mock-mode'), 'true')
            strictEqual(response.body, null)
        }
    },
)
