import Gallery from './components/Gallery';
import './index.css';


export default function App() {
  return (
    <div className="min-h-screen px-4 py-12 sm:px-8 lg:px-16" style={{ backgroundColor: 'var(--color-paper)' }}>
      {/* Page header */}
      <header className="mb-12 text-center">
        <h1
          className="text-[min(3rem,12vw)] sm:text-6xl font-normal leading-tight mb-3"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-ink)' }}
        >
          Photographs
        </h1>
        <p
          className="text-sm tracking-widest uppercase"
          style={{ color: 'var(--color-ink-muted)', fontFamily: 'var(--font-sans)' }}
        >
          Curated from Picsum · 30 images
        </p>
      </header>

      <main>
        <Gallery />
      </main>
    </div>
  );
}
