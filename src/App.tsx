import { useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { Header } from './components/Header'
import { Contact } from './components/Contact'
import { Home } from './pages/Home'
import { ProjectPage } from './pages/ProjectPage'
import { NotFound } from './pages/NotFound'

// Goes to the section named in the address, or to the top when a new page opens.
// The back button keeps the old position.
function ScrollManager() {
  const { pathname, hash } = useLocation()
  const type = useNavigationType()
  const previous = useRef(pathname)

  useEffect(() => {
    const newPage = previous.current !== pathname
    previous.current = pathname
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else if (newPage && type !== 'POP') window.scrollTo(0, 0)
  }, [pathname, hash, type])

  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Routes>
          <Route index element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Contact />
    </BrowserRouter>
  )
}
