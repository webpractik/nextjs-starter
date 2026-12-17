import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { cn as uiCn } from '#/components/ui/cn'
import { cn } from '#/utils/cn'

const padding = fc.constantFrom('px-0', 'px-1', 'px-2', 'px-4', 'px-8')

it.prop([fc.array(padding, { minLength: 1 }), padding, fc.boolean()])(
    'сохраняет последний отступ, независимые классы и условные стили в обеих функциях cn',
    (defaults, override, active) => {
        const expected = active
            ? `py-2 hover:px-1 underline ${override}`
            : `py-2 hover:px-1 ${override}`

        return [cn, uiCn].every(
            (merge) =>
                merge(defaults, ['py-2', 'hover:px-1'], { underline: active }, override) ===
                expected,
        )
    },
)
