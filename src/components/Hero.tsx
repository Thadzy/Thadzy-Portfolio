import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/profile'
import still from '../robot/walk.webp'
import walk from '../robot/walk.mp4'
import walkSmall from '../robot/walk-small.mp4'
import { Portrait } from './Portrait'

export function Hero() {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!playing) video.current?.pause()
    // Some phones block videos that start by themselves, for example to save power
    else video.current?.play().catch((error: DOMException) => error.name === 'NotAllowedError' && setPlaying(false))
  }, [playing])

  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="name">
          <Portrait />
          <h1>{profile.name.split(' ').map((word) => <span key={word}>{word} </span>)}</h1>
        </div>
        <p className="statement">{profile.statement}</p>
        <p className="intro">{profile.intro}</p>
        <div className="actions">
          <Link className="button" to="/#projects">See my projects</Link>
          <a className="button plain" href={`mailto:${profile.email}`}>Email me</a>
        </div>
        <p className="inline-links">
          {profile.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}
        </p>
      </div>
      <div className="stage">
        <video ref={video} poster={still} width={1200} height={1000} muted loop playsInline preload="auto" aria-label="Animation of a six-legged robot walking">
          <source src={walkSmall} type="video/mp4" media="(max-width: 600px)" />
          <source src={walk} type="video/mp4" />
        </video>
        <div className="stage-note">
          <p>The real 3D design of my team's hexapod, animated.</p>
          <button type="button" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
        </div>
      </div>
    </section>
  )
}
