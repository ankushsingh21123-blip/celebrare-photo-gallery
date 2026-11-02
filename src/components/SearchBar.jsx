/**
 * SearchBar — controlled input that calls onSearch as the user types.
 *
 * It receives the handler via props; it does NOT own any state. That keeps
 * this component purely presentational and easy to test in isolation.
 */
export default function SearchBar({ value, onSearch }) {
  return (
    <div className="w-full max-w-lg mx-auto mb-10">
      <label
        htmlFor="search"
        className="block mb-2 text-sm tracking-widest uppercase"
        style={{ color: 'var(--color-ink-muted)', fontFamily: 'var(--font-sans)' }}
      >
        Filter by photographer
      </label>
      <input
        id="search"
        type="search"
        value={value}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="e.g. Alejandro Escamilla"
        autoComplete="off"
        spellCheck="false"
        className="w-full px-4 py-3 rounded-none border-b-2 bg-transparent text-base outline-none transition-colors duration-200 placeholder-shown:italic"
        style={{
          borderColor: 'var(--color-ink-muted)',
          color: 'var(--color-ink)',
          fontFamily: 'var(--font-sans)',
        }}
        // Focus: darken the underline to full ink colour
        onFocus={(e) => (e.target.style.borderColor = 'var(--color-ink)')}
        onBlur={(e) => (e.target.style.borderColor = 'var(--color-ink-muted)')}
      />
    </div>
  );
}

