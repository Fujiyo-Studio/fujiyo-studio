import type { CSSProperties, SVGProps } from 'react'

/** The seal: a rounded square with a grid-built F, whose missing last stroke is a blinking cursor.
 *  Render <MarkSprite /> once; then use <Mark /> anywhere. Colour via `color`, ground via `--mk-bg`,
 *  cursor via `--acc`. */
export function MarkSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="mk" viewBox="0 0 100 100">
          <rect width="100" height="100" rx="20" fill="currentColor" />
          <g fill="var(--mk-bg,#fff)">
            <rect x="16" y="16" width="68" height="13" />
            <rect x="16" y="16" width="13" height="68" />
            <rect x="16" y="44" width="42" height="13" />
          </g>
          <rect className="cu" x="58" y="71" width="26" height="13" fill="var(--acc,var(--mk-bg,#fff))" />
        </symbol>
      </defs>
    </svg>
  )
}

type MarkProps = Omit<SVGProps<SVGSVGElement>, 'style'> & { size?: number; style?: CSSProperties }

export function Mark({ size, style, className = '', children, ...rest }: MarkProps) {
  const s = size ? { width: size, height: size, ...style } : style
  return (
    <svg className={`mk ${className}`.trim()} style={s} aria-hidden={rest['aria-label'] ? undefined : true} {...rest}>
      <use href="#mk" />
      {children}
    </svg>
  )
}

/** Custom properties in inline styles. */
export const vars = (v: Record<string, string>) => v as CSSProperties
