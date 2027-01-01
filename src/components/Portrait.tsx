import { User } from 'lucide-react'
import { profile } from '../data/profile'

// Put your photo in src/media as me.jpg, me.png or me.webp and it appears beside the name.
const [photo] = Object.values(import.meta.glob<string>('../media/me.*', { eager: true, query: '?url', import: 'default' }))

export function Portrait() {
  if (photo) return <img className="portrait" src={photo} alt={profile.name} />
  // Only I see the empty place, while the site runs on my computer
  if (!import.meta.env.DEV) return null
  return (
    <div className="portrait empty">
      <User size={28} aria-hidden />
      <small>Your photo: me.jpg</small>
    </div>
  )
}
