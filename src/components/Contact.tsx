import { profile } from '../data/profile'

export function Contact() {
  return (
    <footer id="contact" className="wrap">
      <div className="contact">
        <h2>Build something with me</h2>
        <p>Write to me about internships, research or a robot that does not work yet.</p>
        <div className="actions">
          <a className="button light" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="button plain" href={`mailto:${profile.email}?subject=CV%20request`}>Ask for my CV</a>
        </div>
      </div>
      <div className="foot">
        <p>{profile.name}, {profile.location}</p>
        <p className="inline-links">
          {profile.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}
        </p>
      </div>
    </footer>
  )
}
