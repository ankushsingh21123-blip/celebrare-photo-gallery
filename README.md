# Photographs — Photo Gallery

A clean, responsive photo gallery built with React + Vite + Tailwind CSS for the Celebrare frontend internship pre-screening assignment.

---

## How to run

**Prerequisites:** Node.js 20 or newer.

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:5173)
npm run dev

# Build for production (output goes to /dist)
npm run build
```

---

## Project structure

```
src/
├── hooks/
│   └── useFetchPhotos.js     # Custom hook — all fetch logic lives here
├── components/
│   ├── Gallery.jsx           # Main view: ties hook + reducer + search together
│   ├── PhotoCard.jsx         # One card: image, author, heart button
│   └── SearchBar.jsx         # Controlled search input
├── favouritesReducer.js      # Pure reducer for the favourites set
├── App.jsx                   # Page shell: header + <Gallery />
├── main.jsx                  # React root, StrictMode wrapper
└── index.css                 # Tailwind import + custom design tokens + keyframes
```

---

## Plain-language explanations

### (a) Why `useReducer` instead of `useState` for favourites

`useState` would work for a simple toggle — you'd just call `setFavourites(prev => ...)` — but there are two reasons `useReducer` is the better choice here.

First, **explicit transitions**: the reducer is a plain function that lists every possible way the favourites set can change (`TOGGLE` and `INIT`). You can read it top to bottom and know exactly what the state will be after any action. With `useState` that logic is scattered wherever `setFavourites` is called.

Second, **`INIT` requires coordinated state replacement**: when the app loads favourites from `localStorage` it needs to replace the whole set at once. Doing that with `useState` would require the same reducer logic anyway — you'd just be hiding it inside a setter. The reducer makes it one named action that's easy to test.

The state shape is a plain object used as a set (`{ "3": true, "12": true }`). This gives O(1) lookup ("is photo 12 favourited?") compared to scanning an array with `.includes()`.

---

### (b) What `useCallback` and `useMemo` each solve, and what would break without them

**`useCallback` on `handleSearch`**

`handleSearch` is passed as a prop to `SearchBar`. Without `useCallback`, React creates a brand-new function object on every render of `Gallery`. When React sees a prop change (even if the function does the same thing), `SearchBar` re-renders. `useCallback` memoises the function reference so the same object is passed to `SearchBar` every time — `SearchBar` only re-renders when the user actually types, not when `Gallery` re-renders for unrelated reasons (like a heart click).

Without it: every heart click re-renders `SearchBar` for no reason. With 30 cards this is fast, but it's still wasted work and demonstrates poor understanding of React rendering.

**`useMemo` on `filteredPhotos`**

The filter runs on every render. Without `useMemo`, clicking a heart (which changes `favourites` and triggers a Gallery re-render) would re-run the author filter even though neither `photos` nor `query` changed. `useMemo` caches the result and only recomputes when `photos` or `query` actually change.

Without it: the filter runs on every favourite toggle, every time. With 30 photos it's imperceptible, but the principle is what the interviewer is testing — you should not recompute derived data unless its inputs changed.

---

### (c) What `useFetchPhotos` returns, and what happens if the API fails

The hook returns three values:

| Return | Type | Meaning |
|--------|------|---------|
| `photos` | `Array` | The 30 photo objects from the Picsum API. Empty array until the fetch succeeds. |
| `loading` | `Boolean` | `true` while the request is in flight; `false` once it finishes (success or failure). |
| `error` | `String \| null` | `null` on success; an error message string if the request failed. |
| `retry` | `Function` | Call this to re-attempt the fetch. Increments an internal counter that triggers the `useEffect` to run again. |

**What happens on failure:** the `catch` block inside the hook sets `error` to the message and `loading` to `false`. Gallery reads `error` and renders an error message with a "Try again" button. Clicking it calls `retry`, which increments a counter that the `useEffect` depends on — causing it to re-fetch. An `AbortController` is used so if the component unmounts before a response arrives, the in-flight request is cancelled and no state update happens (avoids the React "setState on unmounted component" warning).

---

### (d) The hardest part of the build and how it was solved

**Hardest part: making favourites persist across refreshes without a race condition.**

The challenge: `useFetchPhotos` is async, so `photos` is an empty array on the first render. If you try to `INIT` favourites from `localStorage` on mount (before photos arrive), you're loading IDs that reference photos not yet fetched. When photos arrive and Gallery re-renders, the reducer state is already populated — but you need the INIT to happen *after* photos land.

**Solution:** the `useEffect` that dispatches `INIT` depends on `[photos]`. It does nothing if `photos.length === 0`, and only loads from storage once photos arrive. This guarantees the ids in the favourites set always correspond to photos that are actually rendered. A second `useEffect` watches `[favourites]` and writes to localStorage every time the set changes, so toggles are saved immediately.

---

## Design notes

- **Warm paper background** (`#f5f0e8`), dark ink text — no blue/purple gradients.  
- **Lora** (serif) for the heading, **Inter** (sans) for body text.  
- Cards fade in with a slight stagger (40 ms per card, capped at 400 ms total) — `fadeSlideIn` keyframe.  
- Photos zoom gently on hover (`scale-105`, 500 ms ease-out) — no bounce.  
- Heart fills with a small pop (`heartPop` keyframe) — only plays when adding a favourite.  
- Every interactive element has a visible focus ring and an accessible `aria-label`.
