import { Link, useSearchParams } from 'react-router-dom'
import { fields, projects, type Project } from '../data/projects'
import { competitions, education, work } from '../data/profile'
import { Media } from './Media'
import { ReviewBadge } from './ReviewBadge'

const views = [
  { id: 'featured', name: 'Featured' },
  { id: 'year', name: 'By year' },
  { id: 'field', name: 'By field' },
]

function Rows({ items }: { items: Project[] }) {
  return (
    <ul className="rows">
      {items.map((project) => (
        <li key={project.slug}>
          <Link className="row" to={`/projects/${project.slug}`}>
            <span className="row-title">
              {project.title}
              <ReviewBadge slug={project.slug} />
              {project.status && <small>{project.status}</small>}
            </span>
            <span className="row-summary">{project.summary}</span>
            <span className="row-detail">{project.dates}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Featured({ filter, onFilter }: { filter: string; onFilter: (id: string) => void }) {
  const [lead, ...others] = projects.filter((project) => project.featured)
  const rest = projects.filter((project) => !project.featured)

  return (
    <>
      <article className="lead-project">
        <Media project={lead} number={1} />
        <div>
          <h3>
            <Link to={`/projects/${lead.slug}`}>{lead.title}</Link>
            <ReviewBadge slug={lead.slug} />
          </h3>
          <p>{lead.summary}</p>
          <p>{lead.results![0]}</p>
          <p className="meta">{lead.role}, {lead.dates}</p>
        </div>
      </article>

      <div className="featured">
        {others.map((project) => (
          <article key={project.slug} className="card">
            <Media project={project} number={1} />
            <h3>
              <Link to={`/projects/${project.slug}`}>{project.title}</Link>
              <ReviewBadge slug={project.slug} />
            </h3>
            <p>{project.summary}</p>
            <p className="meta">{project.role}, {project.year}</p>
          </article>
        ))}
      </div>

      <div className="archive-head">
        <h3>Everything else</h3>
        <div className="chips" role="group" aria-label="Filter by field">
          {[{ id: 'all', name: `All ${rest.length}` }, ...fields].map((field) => (
            <button key={field.id} type="button" aria-pressed={filter === field.id} onClick={() => onFilter(field.id)}>
              {field.name}
            </button>
          ))}
        </div>
      </div>
      <Rows items={rest.filter((project) => filter === 'all' || project.field === filter)} />
    </>
  )
}

function ByYear() {
  const milestones = [...work, ...competitions, education]
  const years = [...new Set([...projects, ...milestones].map((item) => item.year))].sort((a, b) => b - a)

  return years.map((year) => (
    <section key={year} className="group">
      <h3 className="group-name year">{year}</h3>
      <div>
        <ul className="milestones">
          {milestones.filter((item) => item.year === year).map((item) => (
            <li key={item.title}><strong>{item.title}</strong><span>{item.place}, {item.dates}</span></li>
          ))}
        </ul>
        <Rows items={projects.filter((project) => project.year === year)} />
      </div>
    </section>
  ))
}

function ByField() {
  return fields.map((field) => {
    const items = projects.filter((project) => project.field === field.id)
    return (
      <section key={field.id} className="group">
        <h3 className="group-name">{field.name}<small>{items.length} projects</small></h3>
        <Rows items={items} />
      </section>
    )
  })
}

// The view and the filter live in the address, so a link such as /?view=year opens the right one.
export function ProjectExplorer() {
  const [params, setParams] = useSearchParams()
  const view = views.find((v) => v.id === params.get('view'))?.id ?? 'featured'
  const filter = fields.find((f) => f.id === params.get('field'))?.id ?? 'all'

  return (
    <section id="projects" className="band">
      <div className="wrap">
        <div className="section-head">
          <div>
            <h2>Projects</h2>
            <p>{projects.length} projects since 2023, from a first web page to a robot that walks.</p>
          </div>
          <div className="switch" role="group" aria-label="Arrange projects">
            {views.map((v) => (
              <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setParams(v.id === 'featured' ? {} : { view: v.id }, { replace: true })}>
                {v.name}
              </button>
            ))}
          </div>
        </div>
        {view === 'featured' && <Featured filter={filter} onFilter={(id) => setParams(id === 'all' ? {} : { field: id }, { replace: true })} />}
        {view === 'year' && <ByYear />}
        {view === 'field' && <ByField />}
      </div>
    </section>
  )
}
