import type { ReactNode } from 'react'

/** Mono index label, heading and an optional lede. */
export function SectionHead({ index, label, title, lede }: { index: string; label: string; title: ReactNode; lede?: ReactNode }) {
  return (
    <header className="shead">
      <p className="eyebrow mono">
        <span>{index}</span> {label}
      </p>
      <h2>{title}</h2>
      {lede && <p className="lede">{lede}</p>}
    </header>
  )
}
