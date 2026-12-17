import type { StorybookConfig } from '@storybook/nextjs-vite'

import path from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'

function getAbsolutePath(value: string) {
    return path.dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)))
}

const config: StorybookConfig = {
    stories: [
        '../stories/src/components/**/*.mdx',
        '../stories/src/components/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    ],
    addons: [
        getAbsolutePath('@storybook/addon-vitest'),
        getAbsolutePath('@storybook/addon-a11y'),
        getAbsolutePath('@storybook/addon-docs'),
        getAbsolutePath('@storybook/addon-designs'),
    ],
    framework: getAbsolutePath('@storybook/nextjs-vite'),
    features: {
        docgenServer: false,
    },
    typescript: {
        check: false,
        reactDocgen: false,
    },
    staticDirs: ['../public'],
    viteFinal: (viteConfig) => ({
        ...viteConfig,
        plugins: [...(viteConfig.plugins ?? []), tailwindcss()],
    }),
}

export default config
