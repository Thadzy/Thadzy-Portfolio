import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <section className="band wrap not-found">
      <h1>This page does not exist</h1>
      <p>The address may be old or mistyped.</p>
      <Link className="button" to="/#projects">See all projects</Link>
    </section>
  )
}
