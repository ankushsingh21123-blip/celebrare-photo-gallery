import { useReducer, useCallback, useMemo, useEffect, useState } from 'react';
import { useFetchPhotos } from '../hooks/useFetchPhotos';
import { favouritesReducer } from '../favouritesReducer';
import SearchBar from './SearchBar';
import PhotoCard from './PhotoCard';

const STORAGE_KEY = 'photo-gallery-favourites';
export default function Gallery() {
  const { photos, loading, error, retry } = useFetchPhotos();
  const [favourites, dispatch] = useReducer(favouritesReducer, {});

  useEffect(() => {
    if (photos.length === 0) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const ids = JSON.parse(saved);
        if (Array.isArray(ids) && ids.length > 0) {
          dispatch({ type: 'INIT', ids });
        }
      }
    } catch {
      
    }
  }, [photos]);

  
  useEffect(() => {
    const ids = Object.keys(favourites);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
     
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
              onToggle={(id) => dispatch({ type: 'TOGGLE', id })}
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

