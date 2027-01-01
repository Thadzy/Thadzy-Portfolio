import { lazy, Suspense } from 'react'

// Private notes for Thadzy. They load only with "npm run dev" and are never part of the public build.
const Badge = import.meta.env.DEV ? lazy(() => import('./ReviewNotes').then((m) => ({ default: m.Badge }))) : null
const Notes = import.meta.env.DEV ? lazy(() => import('./ReviewNotes').then((m) => ({ default: m.Notes }))) : null

export function ReviewBadge({ slug }: { slug: string }) {
  return Badge && <Suspense><Badge slug={slug} /></Suspense>
}

export function ReviewPanel({ slug }: { slug: string }) {
  return Notes && <Suspense><Notes slug={slug} /></Suspense>
}
