import { writeFileSync } from 'node:fs'
import { review } from '../src/data/review.private.ts'

const lines = review.map((note) => `- [ ] **${note.slug}**: ${note.question} (Source: ${note.source})`)
writeFileSync('CONTENT_REVIEW.md', `# To confirm before publishing\n\nMade by \`npm run review\` from \`src/data/review.private.ts\`.\n\n${lines.join('\n')}\n`)
console.log(`${review.length} points to confirm, written to CONTENT_REVIEW.md`)
