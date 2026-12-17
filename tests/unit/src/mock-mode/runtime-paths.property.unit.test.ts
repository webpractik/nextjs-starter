import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'
import { vi } from 'vitest'

import { isMockModePagePath, isRequestMockModeEnabled } from '#/mock-mode/runtime'

vi.mock('#/mock-mode/config', () => ({
    mockModePagePaths: ['/catalog/', /^\/preview(?:\/|$)/g],
    mockModeExcludedPagePaths: ['/catalog/private/'],
}))

const segment = fc.stringMatching(/^[a-z0-9_-]+$/)

it.prop([segment, fc.array(segment), fc.nat({ max: 5 })])(
    'соблюдает границы сегментов и приоритет исключений при любой глубине пути',
    (suffix, parts, slashCount) => {
        const tail = parts.map((part) => `/${part}`).join('') + '/'.repeat(slashCount)

        return (
            isMockModePagePath(`/catalog/public${tail}`) &&
            isMockModePagePath(`/catalog/private${suffix}${tail}`) &&
            !isMockModePagePath(`/catalog${suffix}${tail}`) &&
            !isMockModePagePath(`/catalog/private${tail}`)
        )
    },
)

it.prop([segment])('повторно включает моки по регулярному выражению для одного URL', (slug) => {
    const path = `/preview/${slug}`
    const headers = { 'x-url': `https://frontend.example.test${path}?mock-mode=false` }

    return isMockModePagePath(path) && isRequestMockModeEnabled(headers)
})

it.prop([segment, fc.boolean()])(
    'игнорирует в production и разрешённый путь, и включение моков через cookie',
    (slug, byCookie) => {
        const headers = {
            cookie: `mock-mode=${String(byCookie)}`,
            'x-url': `https://frontend.example.test/${byCookie ? 'other' : 'catalog/public'}/${slug}`,
        }
        const enabled = isRequestMockModeEnabled(headers)
        vi.stubEnv('NODE_ENV', 'production')

        try {
            return enabled && !isRequestMockModeEnabled(headers)
        } finally {
            vi.unstubAllEnvs()
        }
    },
)
