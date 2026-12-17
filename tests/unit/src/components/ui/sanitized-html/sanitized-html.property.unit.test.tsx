import { it } from '@fast-check/vitest'
import * as fc from 'fast-check'
import { renderToStaticMarkup } from 'react-dom/server'

import { SanitizedHtml } from '#/components/ui/sanitized-html'

const fragment = fc.record({
    tag: fc.constantFrom('strong', 'em', 'span', 'code'),
    text: fc.stringMatching(/^[\w -]+$/),
})

it.prop([fc.array(fragment, { minLength: 1, maxLength: 6 })])(
    'удаляет скрипты и обработчики событий, сохраняя текст и порядок безопасных тегов',
    (fragments) => {
        const safe = fragments.map(({ tag, text }) => `<${tag}>${text}</${tag}>`).join('')
        const html = fragments
            .map(({ tag, text }) => `<${tag} onclick="run()">${text}</${tag}>`)
            .join('<script>run()</script>')

        return renderToStaticMarkup(<SanitizedHtml html={html} />) === `<div>${safe}</div>`
    },
)
