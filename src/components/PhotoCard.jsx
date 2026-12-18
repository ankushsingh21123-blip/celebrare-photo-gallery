import { useState } from 'react';

/**
 * PhotoCard — displays a single photo, its author, and a favourite toggle.
 *
 * Props:
 *   photo        — one object from the Picsum API response
 *   isFavourited — boolean, true when this photo is in the favourites set
 *   onToggle     — callback called with photo.id when the heart is clicked
 *   style        — passed through so the parent can add stagger delays
 */
export default function PhotoCard({ photo, isFavourited, onToggle, style }) {
  // Local state just to trigger the re-render that drives the CSS animation.
  // We reset it after the animation finishes so it can fire again next click.
  const [popping, setPopping] = useState(false);

  function handleToggle() {
    if (!isFavourited) {
      // Only pop when ADDING a favourite — filling the heart feels significant
      setPopping(true);
    }
    onToggle(photo.id);
  }

  // Build a sized image URL using the Picsum /id/{id}/{w}/{h} pattern.
  // 800×600 is a good balance — large enough for quality, small enough to load fast.
  const imgSrc = `https://picsum.photos/id/${photo.id}/800/600`;

  return (
    <article
      className="card-enter group relative overflow-hidden rounded-sm"
      style={{
        backgroundColor: 'var(--color-paper-dark)',
        ...style, // includes the animation-delay for the stagger effect
      }}
    >
      {/* Photo — slight zoom on hover, no flash or bounce */}
      <div className="overflow-hidden aspect-[4/3]">
        <img
          src={imgSrc}
          alt={`Photograph by ${photo.author}`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      {/* Card footer: author name + heart button */}
      <div className="flex items-center justify-between pl-3 pr-1 py-1">
        <p
          className="text-sm truncate pr-2 leading-tight"
          style={{ color: 'var(--color-ink-muted)', fontFamily: 'var(--font-sans)' }}
        >
          {photo.author}
        </p>

        {/* Heart button — aria-pressed signals its checked/unchecked state to
            screen readers. aria-label describes the action that will happen. */}
        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isFavourited}
          aria-label={
            isFavourited
              ? `Remove ${photo.author} from favourites`
              : `Add ${photo.author} to favourites`
          }
          className="flex-shrink-0 p-3 rounded transition-opacity duration-150 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: 'var(--color-ink)' }}
          // Remove the pop class once the animation is done so it can fire again
          onAnimationEnd={() => setPopping(false)}
        >
          {/* Inline SVG heart — outline when not favourited, filled red when favourited */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            className={popping ? 'heart-pop' : ''}
            aria-hidden="true"
            focusable="false"
          >
            {isFavourited ? (
              /* Filled heart */
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
                   2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
                   C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
                   c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="var(--color-red-heart)"
              />
            ) : (
              /* Outline heart */
              <path
                d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3
                   4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35
                   l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z
                   m-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5
                   4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87
                   C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5
                   0 2.89-3.14 5.74-7.9 10.05z"
                fill="var(--color-ink-muted)"
              />
            )}
          </svg>
        </button>
      </div>
    </article>
  );
}

