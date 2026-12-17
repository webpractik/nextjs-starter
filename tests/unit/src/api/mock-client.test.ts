import type { MockRoute } from '../../../../src/api/mock-client'

import { en, Faker } from '@faker-js/faker'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { fakeCreatePetResponse201 } from '#/api/mocks'

function createSeededFaker() {
    const faker = new Faker({ locale: [en] })
    faker.seed(100)
    faker.setDefaultRefDate('2026-01-01T00:00:00Z')
    return faker
}

describe('клиент сгенерированных моков', () => {
    afterEach(() => {
        vi.doUnmock('../../../../src/api/codegen/mock-client-routes')
        vi.doUnmock('../../../../src/api/mock-scenarios')
        vi.resetModules()
    })

    it('выбирает POST по методу и пути и воспроизводит данные Faker для каждого запроса', async () => {
        const { getMockResponse } = await import('../../../../src/api/mock-client')
        const expected = fakeCreatePetResponse201({ faker: createSeededFaker() })

        const [first, second] = await Promise.all([
            getMockResponse({ method: 'post', url: 'https://api.example.test/pets///?audit=true' }),
            getMockResponse({ method: 'POST', url: '/pets' }),
        ])

        expect(first.status).toBe(201)
        expect(first.statusText).toBe('Created')
        expect(first.headers.get('content-type')).toBe('application/json')
        await expect(first.json()).resolves.toStrictEqual(expected)
        await expect(second.json()).resolves.toStrictEqual(expected)
    })

    it.each([
        [{}, 'GET /'],
        [{ method: 'put', url: '/pets/42?audit=true' }, 'PUT /pets/42'],
        [{ url: 'https://[invalid///?audit=true' }, 'GET https://[invalid'],
    ] as const)('сообщает метод и путь неизвестного маршрута %j', async (config, route) => {
        const { getMockResponse } = await import('../../../../src/api/mock-client')

        await expect(getMockResponse(config)).rejects.toThrow(
            new Error(`Mock response is not configured for ${route}`),
        )
    })

    it('возвращает ответ первого подходящего маршрута и помечает его как мок', async () => {
        const mockRoutes = [
            {
                method: 'GET',
                pattern: /^\/pet\/findByStatus$/,
                create: ({ faker }) => [{ id: 1, name: 'Rex', breed: faker.animal.dog() }],
            },
            {
                method: 'GET',
                pattern: /^\/pet\/findByStatus$/,
                create: () => [{ id: 2, name: 'Second match' }],
            },
        ] satisfies MockRoute[]

        vi.doMock('../../../../src/api/codegen/mock-client-routes', () => ({ mockRoutes }))

        const { getMockResponse } = await import('../../../../src/api/mock-client')
        const response = await getMockResponse({
            method: 'GET',
            url: '/pet/findByStatus?status=available',
        })

        expect(response).toBeInstanceOf(Response)
        await expect(response.json()).resolves.toStrictEqual([
            { id: 1, name: 'Rex', breed: createSeededFaker().animal.dog() },
        ])
        expect(response.status).toBe(200)
        expect(response.statusText).toBe('OK')
        expect(response.headers.get('x-mock-mode')).toBe('true')
    })

    it('отдаёт ответ именованного сценария раньше подходящего сгенерированного маршрута', async () => {
        const mockRoutes = [
            {
                method: 'GET',
                pattern: /^\/pet\/findByStatus$/,
                status: 200,
                create: () => [{ id: 1, name: 'Generated pet' }],
            },
        ] satisfies MockRoute[]

        vi.doMock('../../../../src/api/codegen/mock-client-routes', () => ({ mockRoutes }))
        vi.doMock('../../../../src/api/mock-scenarios', () => ({
            getMockScenarioRoute: () => ({
                method: 'GET',
                pattern: /^\/pet\/findByStatus$/,
                status: 202,
                create: () => [{ id: 2, name: 'Scenario pet' }],
            }),
        }))

        const { getMockResponse } = await import('../../../../src/api/mock-client')
        const response = await getMockResponse(
            {
                method: 'GET',
                url: '/pet/findByStatus',
            },
            'default',
        )

        await expect(response.json()).resolves.toStrictEqual([{ id: 2, name: 'Scenario pet' }])
        expect(response.status).toBe(202)
        expect(response.statusText).toBe('Accepted')
    })

    it.each([
        [302, 'Found'],
        [206, 'OK'],
    ] as const)('возвращает пустой ответ %i без фабрики', async (status, statusText) => {
        const mockRoutes = [{ method: 'GET', pattern: /^\/export$/, status }] satisfies MockRoute[]
        vi.doMock('../../../../src/api/codegen/mock-client-routes', () => ({ mockRoutes }))

        const { getMockResponse } = await import('../../../../src/api/mock-client')
        const response = await getMockResponse({ url: '/export' })

        expect(response.status).toBe(status)
        expect(response.statusText).toBe(statusText)
        expect(response.body).toBeNull()
        expect(response.headers.has('content-type')).toBe(false)
    })

    it('пропускает фабрику и возвращает пустой Response для статуса 204', async () => {
        const create = vi.fn(() => ({ deleted: true }))
        const mockRoutes = [
            { method: 'DELETE', pattern: /^\/pets\/[^/]+$/, status: 204, create },
        ] satisfies MockRoute[]
        vi.doMock('../../../../src/api/codegen/mock-client-routes', () => ({ mockRoutes }))

        const { getMockResponse } = await import('../../../../src/api/mock-client')
        const response = await getMockResponse({
            method: 'DELETE',
            url: 'https://api.example.test/pets/pet_123?audit=true',
        })

        expect(create).not.toHaveBeenCalled()
        expect(response.status).toBe(204)
        expect(response.statusText).toBe('No Content')
        expect(response.body).toBeNull()
        await expect(response.text()).resolves.toBe('')
        expect(response.headers.get('content-type')).toBeNull()
        expect(response.headers.get('x-mock-mode')).toBe('true')
    })
})
