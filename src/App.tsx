const swatches = [
  { name: 'charcoal', className: 'bg-charcoal' },
  { name: 'deep', className: 'bg-deep' },
  { name: 'panel', className: 'bg-panel' },
  { name: 'paper', className: 'bg-paper' },
  { name: 'accent', className: 'bg-accent' },
  { name: 'ok', className: 'bg-ok' },
] as const

export default function App() {
  return (
    <main className="relative grid min-h-screen place-items-center px-[var(--gutter)] py-16">
      <div className="crt-scanlines" aria-hidden="true" />
      <div className="crt-grain" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />

      <section
        aria-labelledby="foundation-title"
        className="panel grid-bg w-full max-w-[var(--container-max)] p-6 sm:p-10 lg:p-12"
      >
        <p className="label">RetroRepo.io // Build 000 — placeholder</p>
        <h1 id="foundation-title" className="mt-4 font-display text-display-m">
          SYSTEM <span className="text-accent">//</span> FOUNDATION ONLINE
        </h1>
        <p className="mt-4 max-w-[var(--measure)] text-small text-muted">
          Design tokens compiled. Toolchain verified. This deliberately plain
          panel is the only page until the workstation units arrive.
        </p>

        <hr className="hairline my-8" />
        <p className="label">Palette</p>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {swatches.map((swatch) => (
            <li key={swatch.name}>
              <div
                className={`h-12 border border-line ${swatch.className}`}
                aria-hidden="true"
              />
              <p className="mt-2 text-micro text-muted">{swatch.name}</p>
            </li>
          ))}
        </ul>

        <hr className="hairline my-8" />
        <p className="label">Type specimen</p>
        <p className="mt-3 font-display text-heading">
          IBM Plex Mono // display 600
        </p>
        <p className="mt-2 text-body">
          JetBrains Mono Variable // body 400 — 0123456789 {'{}[]<>;'}
        </p>
        <p className="mt-2 text-micro uppercase tracking-[0.12em] text-muted">
          Micro label // 11px // 0.12em tracking
        </p>
      </section>
    </main>
  )
}
