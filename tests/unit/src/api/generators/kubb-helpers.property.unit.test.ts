import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { normalizeFaker } from '#/api/generators/kubb-helpers'

const factoryNames = fc.array(fc.stringMatching(/^fake[A-Z][a-z]{0,10}$/), {
    minLength: 1,
    maxLength: 6,
})

it.prop([factoryNames, fc.boolean()])(
    'передаёт options всем вложенным фабрикам Faker и сохраняет исходный аргумент',
    (names, withData) => {
        let call = withData ? 'data' : ''
        let expected = call

        for (const name of names) {
            call = `${name}(${call})`
            expected = expected ? `${name}(options, ${expected})` : `${name}(options)`
        }

        const source = `export function fakeRoot(data?: Partial<Item>) { return ${call} }`

        return normalizeFaker(source).includes(`return ${expected} }`)
    },
)
