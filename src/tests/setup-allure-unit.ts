import { aroundEach } from 'vitest'

import { frontendAllureLayers, setFrontendAllureLabels } from './allure-labels'

// fast-check повторяет beforeEach для каждого примера. Метки нужны один раз на тест.
aroundEach(async (runTest, { task }) => {
    await setFrontendAllureLabels(task.file.filepath, frontendAllureLayers.unit)
    await runTest()
})
