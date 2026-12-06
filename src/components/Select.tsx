import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

interface Props {
  name: string
  options: string[]
  defaultValue?: string
  labelledBy: string
}

/** A listbox in the terminal style of the contact form.
 *  Keyboard: arrows / Home / End move, Enter or Space picks, Escape or Tab closes, letters jump. */
export function Select({ name, options, defaultValue, labelledBy }: Props) {
  const id = useId()
  const [value, setValue] = useState(defaultValue ?? options[0])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => Math.max(0, options.indexOf(value)))
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)

  // close on any click outside
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  // focus moves into the list when it opens, so the keyboard drives it
  useEffect(() => {
    if (open) list.current?.focus({ preventScroll: true })
  }, [open])

  const show = () => {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const pick = (i: number) => {
    setValue(options[i])
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }

  const onButtonKey = (e: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      show()
    }
  }

  const onListKey = (e: KeyboardEvent) => {
    const last = options.length - 1
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((a) => Math.min(last, a + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((a) => Math.max(0, a - 1))
        break
      case 'Home':
        e.preventDefault()
        setActive(0)
        break
      case 'End':
        e.preventDefault()
        setActive(last)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        pick(active)
        break
      case 'Escape':
        e.preventDefault()
        setOpen(false)
        button.current?.focus({ preventScroll: true })
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        if (e.key.length === 1) {
          const k = e.key.toLowerCase()
          const n = options.findIndex((o, i) => i > active && o.toLowerCase().startsWith(k))
          const f = n >= 0 ? n : options.findIndex((o) => o.toLowerCase().startsWith(k))
          if (f >= 0) setActive(f)
        }
    }
  }

  return (
    <div className={open ? 'sel open' : 'sel'} ref={root}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        ref={button}
        className="sel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelledBy} ${id}-val`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onButtonKey}
      >
        <span id={`${id}-val`}>{value}</span>
        <span className="sel-chev" aria-hidden="true" />
      </button>
      <ul
        id={`${id}-list`}
        ref={list}
        className="sel-list"
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelledBy}
        aria-activedescendant={open ? `${id}-o${active}` : undefined}
        onKeyDown={onListKey}
        inert={!open}
      >
        {options.map((o, i) => (
          <li
            key={o}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={o === value}
            className={i === active ? 'on' : undefined}
            onPointerEnter={() => setActive(i)}
            onClick={() => pick(i)}
          >
            <span className="mono idx">{String(i + 1).padStart(2, '0')}</span>
            <span className="lab">{o}</span>
            <span className="tick" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
