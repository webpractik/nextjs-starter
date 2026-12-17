import { defineConfig } from 'taze'

export default defineConfig({
    concurrency: 5,
    depFields: {
        overrides: false,
    },
    githubActions: false,
    includeLocked: true,
    maturityPeriod: 3,
    mode: 'minor',
    nodeVersion: false,
    requestTimeout: 30_000,
})
