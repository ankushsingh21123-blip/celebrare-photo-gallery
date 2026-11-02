import { useState, useEffect } from 'react';

const API_URL = 'https://picsum.photos/v2/list?limit=30';


export function useFetchPhotos() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  useEffect(() => {
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    fetch(API_URL, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`API error: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then((data) => {
        setPhotos(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load photographs. Check your connection.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [retryCount]); 
  const retry = () => setRetryCount((c) => c + 1);
  return { photos, loading, error, retry };
}

