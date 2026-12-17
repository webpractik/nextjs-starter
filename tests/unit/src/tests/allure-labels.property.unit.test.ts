import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { getFrontendAllureFeature } from '#/tests/allure-labels'

const folder = fc.stringMatching(/^[a-z0-9-]+$/)

it.prop([fc.array(folder), folder, fc.constantFrom('/', '\\')])(
    'определяет раздел Allure для относительных и абсолютных путей с любым разделителем',
    (folders, group, separator) => {
        const root = folders.map((name) => `dir-${name}`)
        const path = ['src', 'components', `(${group})`, 'ui', 'item.test.tsx']

        return (
            getFrontendAllureFeature(path.join(separator)) === 'UI components' &&
            getFrontendAllureFeature(['', ...root, ...path].join(separator)) === 'UI components'
        )
    },
)
