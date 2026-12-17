import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { getQueryClient } from '#/utils/get-query-client'

it.prop([fc.string({ unit: 'binary' }), fc.integer()])(
    'изолирует кеш одного и того же ключа между серверными запросами',
    (resource, id) => {
        const key = [resource, id]
        const first = getQueryClient()
        first.setQueryData(key, 'first')
        const second = getQueryClient()

        try {
            const initial = second.getQueryData(key)
            second.setQueryData(key, 'second')

            return initial === undefined && first.getQueryData(key) === 'first'
        } finally {
            first.clear()
            second.clear()
        }
    },
)
