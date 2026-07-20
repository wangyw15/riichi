type SegmentOption<T extends string> = { value: T; label: string }

export function Segment<T extends string>({ options, value, onChange }: {
  options: SegmentOption<T>[]; value: T; onChange: (v: T) => void
}) {
  return (
    <div className="inline-flex rounded-lg border bg-muted p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            value === o.value ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
