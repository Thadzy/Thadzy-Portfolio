// Makes one real page per project after the build, so that direct links and search engines work on GitHub Pages.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { projects } from '../src/data/projects.ts'

const html = readFileSync('dist/index.html', 'utf8')
const safe = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

for (const { slug, title, summary } of projects) {
  mkdirSync(`dist/projects/${slug}`, { recursive: true })
  writeFileSync(
    `dist/projects/${slug}/index.html`,
    html
      .replace(/<title>.*?<\/title>/, () => `<title>${safe(title)}, Thadchai Suksaran</title>`)
      .replace(/(property="og:title" content=")[^"]*/, (_, start) => start + safe(title))
      .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, (_, start) => start + safe(summary)),
  )
}
// Any other address shows the "not found" page
writeFileSync('dist/404.html', html)
writeFileSync('dist/.nojekyll', '')
console.log(`${projects.length} project pages`)
