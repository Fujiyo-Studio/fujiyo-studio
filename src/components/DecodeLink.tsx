import { useEffect, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react"
import { useDecode } from '../hooks/useDecode'

export function DecodeLink({ children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: string }) {
  const { shown, handlers } = useDecode(children)
  return (
    <a {...rest} {...handlers} aria-label={children}>
      {shown}
    </a>
  )
}

export function DecodeButton({ children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { children: string }) {
  const { shown, handlers } = useDecode(children)
  return (
    <button {...rest} {...handlers} aria-label={children}>
      {shown}
    </button>
  )
}

/** Text that decodes from glyphs whenever it changes. */
export function DecodeText({ text, className }: { text: string; className?: string }) {
  const { shown, handlers } = useDecode(text)
  const run = handlers.onFocus
  useEffect(() => {
    run()
  }, [run])
  return (
    <span className={className} aria-live="polite" aria-label={text}>
      {shown}
    </span>
  )
}
