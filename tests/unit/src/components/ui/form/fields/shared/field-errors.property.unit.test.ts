import { isDeepStrictEqual } from 'node:util'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { fieldErrorMessages } from '#/components/ui/form/fields/shared'

const message = fc.string({ minLength: 1, unit: 'binary' })
const hiddenError = fc.oneof(
    fc.constantFrom(null, undefined, '', [], { message: '' }),
    fc.record({ message: fc.integer() }),
    fc.record({ reason: fc.string() }),
)

it.prop([
    message,
    fc.array(fc.oneof(message, fc.boolean(), fc.integer()), { minLength: 1 }),
    fc.array(hiddenError, { minLength: 1 }),
    fc.nat({ max: 6 }),
])(
    'собирает сообщения из вложенных ошибок в исходном порядке и сохраняет повторы',
    (repeatedMessage, messages, hiddenErrors, depth) => {
        const expectedMessages = [repeatedMessage, ...messages.map(String), repeatedMessage]
        let nested: unknown[] = [hiddenErrors, ...messages]

        for (let level = 0; level < depth; level++) {
            nested = [nested]
        }

        const errors = [new Error(repeatedMessage), nested, { message: repeatedMessage }]

        return isDeepStrictEqual(
            fieldErrorMessages({ state: { meta: { errors } } }),
            expectedMessages,
        )
    },
)
