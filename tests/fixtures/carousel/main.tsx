import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ProjectCarousel } from '../../../src/features/projects/ProjectCarousel'
import './style.css'
const query = new URLSearchParams(location.search)
document.documentElement.dir = query.get('dir') === 'rtl' ? 'rtl' : 'ltr'
const count = Number(query.get('count') ?? 4)
const colors = ['#182c37', '#e9d8a2', '#bae6dd', '#bfccd6']
const images = colors.slice(0, count).map((color, index) => ({
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="${color}"/><circle cx="600" cy="180" r="100" fill="#03c39a"/><rect x="70" y="100" width="240" height="6" fill="#fff"/><text x="70" y="270" font-size="96" font-family="serif" fill="${index ? '#182c37' : '#fff'}">0${index + 1}</text><text x="70" y="405" font-size="19" font-family="sans-serif" fill="${index ? '#182c37' : '#fff'}">TEST FIXTURE — NOT A PROJECT SCREENSHOT</text></svg>`)}`,
  alt: `Abstract test fixture ${index + 1}`,
  width: 800,
  height: 500,
}))
function Fixture() {
  const [enabled, setEnabled] = useState(true)
  return (
    <main>
      <h1>Carousel interaction fixture</h1>
      <p>Abstract test imagery only. No project assets are represented here.</p>
      <button onClick={() => setEnabled(!enabled)}>
        Toggle gallery visibility
      </button>
      <div className="gallery" hidden={!enabled}>
        <ProjectCarousel
          images={images}
          label="Test fixture"
          enabled={enabled}
        />
      </div>
      <p>Scroll space for testing vertical touch gestures.</p>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Fixture />)
