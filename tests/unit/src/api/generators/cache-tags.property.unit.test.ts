import type {
    ContractOperation,
    ContractPathParameter,
    ContractSchemaType,
} from '#/api/generators/contract'

import { isDeepStrictEqual } from 'node:util'

import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'

import { collectCacheTags } from '#/api/generators/cache-tags'

const sharedParameters = fc.uniqueArray(
    fc.record({
        name: fc.stringMatching(/^scope[A-Z][a-z]{0,8}$/),
        schemaType: fc.constantFrom<ContractSchemaType>('number', 'string', 'string | number'),
    }),
    { selector: (parameter) => parameter.name, minLength: 1, maxLength: 5 },
)

it.prop([sharedParameters])(
    'объединяет типы одноимённых параметров для тега без дублей при любом порядке операций',
    (parameters) => {
        const parameterLists: ContractPathParameter[][] = [
            [{ name: 'resourceId', schemaType: 'number' }, ...parameters],
            [...parameters.toReversed(), { name: 'resourceId', schemaType: 'string' }],
        ]
        const operations: ContractOperation[] = parameterLists.map((pathParameters, index) => {
            const suffix = pathParameters.map(({ name }) => `{${name}}`).join('/')

            return {
                method: 'get',
                operationId: `readResource${index}`,
                path: `/resources/${index}/${suffix}`,
                pathParameters,
                responses: [],
                tags: ['resources'],
            }
        })
        const expectedParameters: ContractPathParameter[] = [
            { name: 'resourceId', schemaType: 'string | number' },
            ...parameters,
        ]
        const expected = new Map(
            expectedParameters.map(({ name, schemaType }) => [name, schemaType]),
        )

        return [operations, operations.toReversed()].every((orderedOperations) => {
            const models = collectCacheTags({ openapi: '3.2.0', operations: orderedOperations })
            const merged = models.get('resources')?.pathParameters

            return (
                models.size === 1 &&
                merged?.length === expected.size &&
                isDeepStrictEqual(
                    new Map(merged.map(({ name, schemaType }) => [name, schemaType])),
                    expected,
                )
            )
        })
    },
)
