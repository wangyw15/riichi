import { useLayoutEffect, useRef, useState } from 'react'

type SegmentOption<T extends string> = { value: T; label: string }

export function Segment<T extends string>({ options, value, onChange }: {
  options: SegmentOption<T>[]; value: T; onChange: (v: T) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef(new Map<T, HTMLButtonElement>())
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const update = () => {
      const el = buttonRefs.current.get(value)
      if (!el) return
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
    }
    update()
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [value, options])

  return (
    <div ref={containerRef} className="relative inline-flex rounded-lg border bg-muted p-1">
      {indicator && (
        <span
          aria-hidden
          className="absolute top-1 bottom-1 rounded-md bg-primary shadow transition-all duration-200 ease-in-out"
          style={{ left: indicator.left, width: indicator.width }}
        />
      )}
      {options.map((o) => (
        <button
          key={o.value}
          ref={(el) => {
            if (el) buttonRefs.current.set(o.value, el)
            else buttonRefs.current.delete(o.value)
          }}
          onClick={() => onChange(o.value)}
          className={`relative z-10 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            value === o.value ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
