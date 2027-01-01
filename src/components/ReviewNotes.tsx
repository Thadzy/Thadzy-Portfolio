type Note = { slug: string; question: string; source: string }

// The notes stay on this computer (see .gitignore), so the site must also work without them.
const files = import.meta.glob<{ review: Note[] }>('../data/review.private.ts', { eager: true })
const review = Object.values(files)[0]?.review ?? []

const notesFor = (slug: string) => review.filter((note) => note.slug === slug)

export function Badge({ slug }: { slug: string }) {
  return notesFor(slug).length > 0 && <small className="review-badge">To confirm</small>
}

export function Notes({ slug }: { slug: string }) {
  const notes = notesFor(slug)
  if (!notes.length) return null
  return (
    <aside className="review-notes">
      <strong>To confirm before publishing. Only you see this box.</strong>
      <ul>{notes.map((note) => <li key={note.question}>{note.question} <em>Source: {note.source}.</em></li>)}</ul>
    </aside>
  )
}
