import { Link } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { ProjectExplorer } from '../components/ProjectExplorer'
import { ReviewPanel } from '../components/ReviewBadge'
import { competitions, education, now, profile, publications, skills, work, type Experience } from '../data/profile'

function Entries({ items }: { items: Experience[] }) {
  return (
    <ol className="entries">
      {items.map((item) => (
        <li key={item.title}>
          <span className="when">{item.dates}</span>
          <div>
            <h4>{item.title}</h4>
            <p className="place">{item.place}</p>
            <p>{item.text}</p>
            {item.project && <Link to={`/projects/${item.project}`}>See the project</Link>}
          </div>
        </li>
      ))}
    </ol>
  )
}

// Authors, with my own name marked
function Authors({ names }: { names: string }) {
  const [before, after] = names.split(profile.name)
  return <p className="authors">{before}{after !== undefined && <strong>{profile.name}</strong>}{after}</p>
}

export function Home() {
  return (
    <>
      <Hero />
      <ProjectExplorer />

      <section id="experience" className="band wrap rail">
        <h2>Experience</h2>
        <div>
          <ReviewPanel slug="experience" />
          <h3>Work and training</h3>
          <Entries items={work} />
          <h3>Competitions</h3>
          <Entries items={competitions} />
          <h3>Education</h3>
          <Entries items={[education]} />
        </div>
      </section>

      <section id="publications" className="band wrap rail">
        <h2>Publications</h2>
        <ul className="papers">
          {publications.map((paper) => (
            <li key={paper.title}>
              <h3>{paper.url ? <a href={paper.url} target="_blank" rel="noreferrer">{paper.title}</a> : paper.title}</h3>
              {paper.authors && <Authors names={paper.authors} />}
              <p>{paper.venue}. {paper.role}. <strong>{paper.status}.</strong></p>
            </li>
          ))}
        </ul>
      </section>

      <section id="skills" className="band wrap rail">
        <h2>Skills</h2>
        <div className="skills">
          {skills.map((group) => (
            <div key={group.name}>
              <h3>{group.name}</h3>
              <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="band wrap rail">
        <h2>About</h2>
        <div className="about">
          {profile.about.map((text) => <p key={text}>{text}</p>)}
          <h3>Working on now, {now.date}</h3>
          <ul>{now.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>
    </>
  )
}
