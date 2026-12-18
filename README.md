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

`useCallback` keeps the handler reference stable when the parent renders. The current search component still renders with its parent because it is not memoized.

**`useMemo` on `filteredPhotos`**

The filter runs on every render. Without `useMemo`, clicking a heart (which changes `favourites` and triggers a Gallery re-render) would re-run the author filter even though neither `photos` nor `query` changed. `useMemo` caches the result and only recomputes when `photos` or `query` actually change.

Without it: the filter runs on every favourite toggle, every time. With 30 photos it's imperceptible, but the principle is what the interviewer is testing — you should not recompute derived data unless its inputs changed.

---

### (c) What `useFetchPhotos` returns, and what happens if the API fails

The hook returns four values:

| Return | Type | Meaning |
|--------|------|---------|
| `photos` | `Array` | The 30 photo objects from the Picsum API. Empty array until the fetch succeeds. |
| `loading` | `Boolean` | `true` while the request is in flight; `false` once it finishes (success or failure). |
| `error` | `String \| null` | `null` on success; an error message string if the request failed. |
| `retry` | `Function` | Call this to re-attempt the fetch. Increments an internal counter that triggers the `useEffect` to run again. |

**What happens on failure:** the `catch` block inside the hook sets `error` to the message and `loading` to `false`. Gallery reads `error` and renders an error message with a "Try again" button. Clicking it calls `retry`, which increments a counter that the `useEffect` depends on — causing it to re-fetch. An `AbortController` is used so if the component unmounts before a response arrives, the in-flight request is cancelled and no state update happens (avoids the React "setState on unmounted component" warning).

---

### (d) The hardest part of the build and how it was solved

The original first render wrote an empty list before the photos arrived. On the next load the previous favourites had already disappeared. The reducer now reads saved IDs during initialization, independently of the network. Only a heart toggle schedules a write. Failed requests and retries leave saved IDs alone. If storage is blocked, a status message explains that changes are temporary.

### Browser regression check

Run `npm run build`, then `python tests/gallery.py` with Python Playwright and Chrome installed. Local fixtures exercise keyboard search and toggling, a failed reload, a retry and persistence after removal at 320, 390 and 1280 pixels. The test makes no requests to Picsum.

### Publish to GitHub Pages

Run `npm run build:pages` to regenerate the static files in `docs/`. Commit that output and serve the `master` branch's `/docs` folder on GitHub Pages. The production bundle uses relative URLs. Photo metadata and images still load from Picsum, so viewing the live collection requires a network connection.

---

## Design notes

- **Warm paper background** (`#f5f0e8`), dark ink text — no blue/purple gradients.  
- **Lora** (serif) for the heading, **Inter** (sans) for body text.  
- Cards fade in with a slight stagger (40 ms per card, capped at 400 ms total) — `fadeSlideIn` keyframe.  
- Photos zoom gently on hover (`scale-105`, 500 ms ease-out) — no bounce.  
- Heart fills with a small pop (`heartPop` keyframe) — only plays when adding a favourite.  
- Every interactive element has a visible focus ring and an accessible `aria-label`.
