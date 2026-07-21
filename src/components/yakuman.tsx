import { useEffect, useState } from 'react'
import { YAKUMAN_LIST } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function YakumanSelect({ isOpen, onChange }: {
  isOpen: boolean
  onChange: (yakuman: string | null) => void
}) {
  const [yakuman, setYakuman] = useState<string | null>(null)

  useEffect(() => {
    onChange(yakuman)
  }, [onChange, yakuman])

  return (
    <Card className="animate-ark-reveal" style={{ animationDelay: '160ms' }}>
      <CardHeader>
        <p className="ark-micro-label text-muted-foreground">03 / YAKUMAN</p>
        <CardTitle className="text-base">役满（选择后忽略普通役）</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {YAKUMAN_LIST.map((y) => {
            const disabled = isOpen && !!y.closedOnly
            const active = yakuman === y.id
            return (
              <Button key={y.id} size="sm" disabled={disabled}
                variant={active ? 'default' : 'outline'}
                onClick={() => setYakuman(active ? null : y.id)}>
                {y.name}
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
