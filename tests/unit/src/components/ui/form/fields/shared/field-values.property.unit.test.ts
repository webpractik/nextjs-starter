import { isDeepStrictEqual } from 'node:util'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import {
    asSliderValue,
    defaultNumberFormat,
    defaultNumberParse,
    defaultSliderValueLabel,
    fieldValueAsString,
} from '#/components/ui/form/fields/shared'

const textValue = fc.string({ unit: 'binary' })
const finiteNumber = fc.double({ noNaN: true, noDefaultInfinity: true })
const nonTextValue = fc.oneof(
    fc.constantFrom(null, undefined),
    fc.boolean(),
    fc.array(finiteNumber),
    fc.record({ value: textValue }),
)

it.prop([
    fc.oneof(
        finiteNumber,
        fc.constantFrom(
            -0,
            Number.MIN_VALUE,
            Number.MAX_VALUE,
            Number.MIN_SAFE_INTEGER,
            Number.MAX_SAFE_INTEGER,
            -Infinity,
            Infinity,
        ),
    ),
])('восстанавливает число после форматирования и обратного преобразования', (value) => {
    return defaultNumberParse(defaultNumberFormat(value)) === value
})

it.prop([textValue])('сохраняет исходный текст текстового и числового полей', (value) => {
    return fieldValueAsString(value) === value && defaultNumberFormat(value) === value
})

it.prop([nonTextValue])('показывает пустую строку для неподдерживаемых значений полей', (value) => {
    return fieldValueAsString(value) === '' && defaultNumberFormat(value) === ''
})

it.prop([finiteNumber])(
    'сохраняет одиночное значение ползунка и показывает его в подписи',
    (value) => {
        return (
            Object.is(asSliderValue(value), value) &&
            defaultSliderValueLabel(value) === String(value)
        )
    },
)

it.prop([fc.array(finiteNumber, { minLength: 2 })])(
    'сохраняет порядок значений ползунка и их подписей',
    (values) => {
        const expectedLabels = values.map(String)

        return (
            isDeepStrictEqual(asSliderValue([...values]), values) &&
            isDeepStrictEqual(defaultSliderValueLabel(values).split(' - '), expectedLabels)
        )
    },
)

it.prop([
    fc.array(finiteNumber, { minLength: 1 }),
    fc.oneof(textValue, nonTextValue),
    fc.array(finiteNumber),
])(
    'возвращает ноль, если в наборе значений ползунка есть нечисловой элемент',
    (left, value, right) => {
        return asSliderValue([...left, value, ...right]) === 0
    },
)
