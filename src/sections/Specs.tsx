import { SectionHead } from '../components/SectionHead'
import { SHEET, SPECS } from '../content'

export function Specs() {
  return (
    <section className="band" id="specs">
      <div className="wrap">
        <SectionHead
          index="03"
          label="Spec sheet"
          title="Numbers beat adjectives."
          lede="The track record and the terms, in the units that matter."
        />
        <div className="stats">
          {SPECS.map(([n, unit, text]) => (
            <div key={unit}>
              <p className="num">{n}</p>
              <p className="unit mono">{unit}</p>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <dl className="sheet">
          {SHEET.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className="mono">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
