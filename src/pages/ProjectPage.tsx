import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fields, projects } from '../data/projects'
import { profile } from '../data/profile'
import { Media } from '../components/Media'
import { ReviewPanel } from '../components/ReviewBadge'
import { NotFound } from './NotFound'

function Points({ title, items, className }: { title: string; items?: string[]; className?: string }) {
  if (!items?.length) return null
  return (
    <section className={className}>
      <h2>{title}</h2>
      {items.length === 1 ? <p>{items[0]}</p> : <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>}
    </section>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index]

  useEffect(() => {
    document.title = project ? `${project.title}, ${profile.name}` : profile.name
    return () => { document.title = profile.name }
  }, [project])

  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]
  const facts = [
    ['When', project.dates],
    ['My role', project.role],
    ['Team', project.team],
    ['Field', fields.find((field) => field.id === project.field)!.name],
    ['Status', project.status],
  ].filter(([, value]) => value)

  return (
    <article className="project wrap">
      <Link to="/#projects" className="back">All projects</Link>
      <h1>{project.title}</h1>
      <p className="lead">{project.summary}</p>
      <ReviewPanel slug={project.slug} />
      <Media project={project} number={1} caption />

      <div className="project-body">
        <aside>
          <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <h2>Tools</h2>
          <ul className="tools">{project.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          {project.links && (
            <>
              <h2>Links</h2>
              <ul className="links">
                {project.links.map((link) => <li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>)}
              </ul>
            </>
          )}
        </aside>
        <div className="story">
          {project.problem && <section><h2>The problem</h2><p>{project.problem}</p></section>}
          <Points title={project.featured ? 'What I did' : 'How it works'} items={project.work} />
          <Points title="The result" items={project.results} className="result" />
          <Points title="Where it stops" items={project.limits} className="limits" />
          {project.media.length > 1 && (
            <div className="more-media">
              {project.media.slice(1).map((item, i) => <Media key={item.label} project={project} number={i + 2} caption />)}
            </div>
          )}
          {project.credit && <p className="credit">{project.credit}</p>}
        </div>
      </div>

      <Link className="next" to={`/projects/${next.slug}`}><span>Next project</span><strong>{next.title}</strong></Link>
    </article>
  )
}
