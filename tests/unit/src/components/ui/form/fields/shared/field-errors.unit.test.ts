import { expect, it } from 'vitest'

import { fieldErrorMessages } from '../../../../../../../../src/components/ui/form/fields/shared/field-errors'

function fieldWithErrors(errors: unknown[]) {
    return {
        state: {
            meta: {
                errors,
            },
        },
    }
}

it('собирает пользовательские сообщения из всех поддерживаемых вложенных форм ошибок', () => {
    expect(
        fieldErrorMessages(
            fieldWithErrors([
                'Required',
                new Error('Invalid email'),
                { message: 'Already used' },
                ['Nested', true, false, 0, 404, [{ message: 'Deep issue' }]],
            ]),
        ),
    ).toStrictEqual([
        'Required',
        'Invalid email',
        'Already used',
        'Nested',
        'true',
        'false',
        '0',
        '404',
        'Deep issue',
    ])
})

it('пропускает неподдерживаемые примитивы и сохраняет соседние сообщения', () => {
    expect(fieldErrorMessages(fieldWithErrors([1n, 'Required', Symbol('error')]))).toStrictEqual([
        'Required',
    ])
})

it('игнорирует пустые значения и объекты без строкового сообщения', () => {
    const emptyError = new Error('placeholder')
    emptyError.message = ''

    expect(
        fieldErrorMessages(fieldWithErrors([undefined, null, '', {}, { message: 42 }, emptyError])),
    ).toStrictEqual([])
})
