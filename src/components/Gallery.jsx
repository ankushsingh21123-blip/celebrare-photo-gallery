import { useReducer, useCallback, useMemo, useEffect, useState, useRef } from 'react';
import { useFetchPhotos } from '../hooks/useFetchPhotos';
import { favouritesReducer } from '../favouritesReducer';
import SearchBar from './SearchBar';
import PhotoCard from './PhotoCard';

const STORAGE_KEY = 'photo-gallery-favourites';
function readFavourites() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(ids)) {
      return favouritesReducer({}, {
        type: 'INIT',
        ids: ids.filter(id => typeof id === 'string' || Number.isInteger(id)),
      });
    }
  } catch {
    // Restricted storage and malformed data should not block the gallery.
  }
  return {};
}

export default function Gallery() {
  const { photos, loading, error, retry } = useFetchPhotos();
  const [favourites, dispatch] = useReducer(favouritesReducer, null, readFavourites);
  const [unsaved, setUnsaved] = useState(false);
  const pendingSave = useRef(false);

  function toggleFavourite(id) {
    pendingSave.current = true;
    dispatch({ type: 'TOGGLE', id });
  }

  useEffect(() => {
    if (!pendingSave.current) return;
    pendingSave.current = false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.keys(favourites)));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [favourites]);

  const [query, setQuery] = useState('');

  const handleSearch = useCallback((value) => {
    setQuery(value);
  }, []);


  const filteredPhotos = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return photos; 
    return photos.filter((p) =>
      p.author.toLowerCase().includes(q)
    );
  }, [photos, query]);


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
     
        <div
          role="status"
          aria-label="Loading photographs"
          className="w-10 h-10 rounded-full border-4 animate-spin"
          style={{
            borderColor: 'var(--color-ink-muted)',
            borderTopColor: 'var(--color-ink)',
          }}
        />
        <p style={{ color: 'var(--color-ink-muted)' }} className="text-sm tracking-wide">
          Loading photographs…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-6 text-center px-4">
        <p className="text-base max-w-sm" style={{ color: 'var(--color-ink)' }}>
          {error}
        </p>
        <button
          type="button"
          onClick={retry}
          className="px-6 py-2 text-sm border transition-opacity duration-150 hover:opacity-70"
          style={{
            borderColor: 'var(--color-ink)',
            color: 'var(--color-ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <section>
      <SearchBar value={query} onSearch={handleSearch} />
      {unsaved && (
        <p role="status" className="mb-6 text-center text-sm">
          Favourites changed in this tab only. Your browser could not save them.
        </p>
      )}

      {filteredPhotos.length === 0 ? (
        <p
          className="text-center py-24 text-base"
          style={{ color: 'var(--color-ink-muted)' }}
        >
          No photographs match &ldquo;{query}&rdquo;.
        </p>
      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredPhotos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              isFavourited={Boolean(favourites[photo.id])}
              onToggle={toggleFavourite}
              style={{
   
                animationDelay: `${Math.min(index, 10) * 40}ms`,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

