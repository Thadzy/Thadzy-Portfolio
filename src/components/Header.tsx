import { Link } from 'react-router-dom'
import { profile } from '../data/profile'

const sections = ['Projects', 'Experience', 'Publications', 'Skills', 'About', 'Contact']

export function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="brand">{profile.nickname}</Link>
      <nav aria-label="Main">
        {sections.map((name) => <Link key={name} to={`/#${name.toLowerCase()}`} className={`to-${name.toLowerCase()}`}>{name}</Link>)}
      </nav>
    </header>
  )
}
