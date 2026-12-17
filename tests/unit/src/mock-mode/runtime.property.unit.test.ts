import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import {
    getCookieValue,
    getHeaderValue,
    getPathnameFromUrl,
    getRequestMockScenario,
    isRequestMockModeEnabled,
} from '#/mock-mode/runtime'

it.prop([fc.string({ unit: 'binary' })])(
    'восстанавливает исходное значение cookie среди соседних ключей',
    (value) => {
        const cookies = `session-id=before; session=${encodeURIComponent(value)}; session-expiry=after`

        return getCookieValue(cookies, 'session') === value
    },
)

it.prop([fc.stringMatching(/^[a-z][a-z0-9-]*$/), fc.string()])(
    'находит заголовок без учёта регистра в объекте и списке пар',
    (name, value) => {
        const uppercaseName = name.toUpperCase()

        return (
            getHeaderValue({ [name]: value }, uppercaseName) === value &&
            getHeaderValue([[uppercaseName, value]], name) === value
        )
    },
)

it.prop([fc.string({ unit: 'binary' }), fc.string()])(
    'извлекает один и тот же путь из относительного и абсолютного URL независимо от query и fragment',
    (item, search) => {
        const pathname = `/items/id-${encodeURIComponent(item)}`
        const url = `${pathname}?q=${encodeURIComponent(search)}#details`

        return (
            getPathnameFromUrl(url) === pathname &&
            getPathnameFromUrl(`https://frontend.example.test${url}`) === pathname
        )
    },
)

it.prop([fc.string({ unit: 'binary' }), fc.boolean()])(
    'читает сценарий и флаг моков независимо друг от друга и от параметров URL',
    (scenario, enabled) => {
        const url = `https://frontend.example.test/?mock-mode=${String(!enabled)}&mock-scenario=ignored`
        const headers = {
            cookie: `mock-scenario=${encodeURIComponent(scenario)}; mock-mode=${String(enabled)}`,
            'x-url': url,
        }

        return (
            getRequestMockScenario(headers) === scenario &&
            isRequestMockModeEnabled(headers) === enabled &&
            getRequestMockScenario({ 'x-url': url }) === null
        )
    },
)
