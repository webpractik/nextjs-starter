import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { apiBaseUrlSchema, bffPathSchema } from '#/env/schemas'

const segment = fc.stringMatching(/^\w[\w.~-]*$/)
const path = fc.array(segment, { minLength: 1 }).map((parts) => `/${parts.join('/')}`)

it.prop([path, segment])(
    'принимает BFF-путь только с непустыми сегментами от корня',
    (prefix, tail) => {
        return (
            bffPathSchema.safeParse(`${prefix}/${tail}`).success &&
            !bffPathSchema.safeParse(prefix.slice(1)).success &&
            !bffPathSchema.safeParse(`${prefix}//${tail}`).success
        )
    },
)

it.prop([path, fc.integer({ min: 1, max: 65_535 }), fc.string()])(
    'отклоняет завершающий слеш, query и fragment в базовом URL API и пути BFF',
    (pathname, port, value) => {
        const url = `https://api.example.test:${port}${pathname}`
        const suffixes = ['/', `?${encodeURIComponent(value)}`, `#${encodeURIComponent(value)}`]

        return (
            apiBaseUrlSchema.safeParse(url).success &&
            bffPathSchema.safeParse(pathname).success &&
            suffixes.every(
                (suffix) =>
                    !apiBaseUrlSchema.safeParse(url + suffix).success &&
                    !bffPathSchema.safeParse(pathname + suffix).success,
            )
        )
    },
)
