import { Image, Video } from 'lucide-react'
import type { Project } from '../data/projects'
import { findMedia } from '../lib/media'
import { Poster } from './Poster'

type Props = { project: Project; number: number; caption?: boolean }

// Shows the real file when it exists in src/media, and a labelled drawing when it does not.
export function Media({ project, number, caption = false }: Props) {
  const item = project.media[number - 1]
  if (!item) return null
  const file = findMedia(project.slug, number)
  const Icon = item.kind === 'video' ? Video : Image

  return (
    <figure className="media">
      <div className="frame">
        {file?.isVideo && <video src={file.url} controls playsInline preload="metadata" aria-label={item.label} />}
        {file && !file.isVideo && <img src={file.url} alt={item.label} loading="lazy" />}
        {!file && <Poster project={project} flip={number % 2 === 0} />}
      </div>
      {!file && (
        <figcaption className="to-add">
          <Icon size={18} aria-hidden />
          <span>
            {item.kind === 'video' ? 'Video to add' : 'Image to add'}: {item.label.charAt(0).toLowerCase() + item.label.slice(1)}
            {import.meta.env.DEV && caption && <code>src/media/{project.slug}-{number}.{item.kind === 'video' ? 'mp4' : 'jpg'}</code>}
          </span>
        </figcaption>
      )}
      {caption && file && <figcaption>{item.label}</figcaption>}
    </figure>
  )
}
