import { isDeepStrictEqual } from 'node:util'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { parseContractDocument } from '#/api/generators/contract'

const name = fc.stringMatching(/^[a-z][a-z0-9]{0,10}$/)

it.prop([name, name, fc.constantFrom('integer', 'number', 'string')])(
    'разрешает экранированные ссылки на параметр и схему как встроенное определение',
    (prefix, parameterName, type) => {
        const componentName = `${prefix}/~1${parameterName}`
        const pointerSegment = `${prefix}~1~01${parameterName}`
        const parameter = { in: 'path', name: parameterName, required: true, schema: { type } }

        const parse = (pathParameter: unknown) =>
            parseContractDocument({
                openapi: '3.2.0',
                'x-definitions': {
                    parameters: {
                        [componentName]: {
                            ...parameter,
                            schema: { $ref: `#/x-definitions/schemas/${pointerSegment}` },
                        },
                    },
                    schemas: { [componentName]: parameter.schema },
                },
                paths: {
                    [`/resources/{${parameterName}}`]: {
                        parameters: [pathParameter],
                        get: {
                            operationId: 'getResource',
                            summary: 'Читает ресурс',
                            tags: ['resources'],
                            responses: { 200: { description: 'OK' } },
                        },
                    },
                },
            })

        const referenced = parse({ $ref: `#/x-definitions/parameters/${pointerSegment}` })

        return (
            isDeepStrictEqual(referenced, parse(parameter)) &&
            isDeepStrictEqual(referenced.operations[0]?.pathParameters, [
                { name: parameterName, schemaType: type === 'string' ? 'string' : 'number' },
            ])
        )
    },
)
