import { YAKU_LIST } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'

export function Counter({ label, value, onChange, max = 4, hint }: {
  label: string; value: number; onChange: (v: number) => void; max?: number; hint?: string
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <div>
        <span className="text-sm">{label}</span>
        {hint && <span className="text-xs text-muted-foreground ml-2">{hint}</span>}
      </div>
      <div className="flex items-center gap-2">
        <Button size="icon" variant="outline" className="h-7 w-7" disabled={value <= 0}
          onClick={() => onChange(value - 1)}><Minus className="h-3.5 w-3.5" /></Button>
        <span className="w-6 text-center font-mono font-semibold tabular-nums">{value}</span>
        <Button size="icon" variant="outline" className="h-7 w-7" disabled={value >= max}
          onClick={() => onChange(value + 1)}><Plus className="h-3.5 w-3.5" /></Button>
      </div>
    </div>
  )
}

const categories = ['1翻', '2翻', '3翻', '6翻']

export function YakuSelect({ isOpen, disabled, onChange }: {
  isOpen: boolean
  disabled?: boolean
  onChange: (selectedYaku: Set<string>, yakuhaiCount: number, dora: number) => void
}) {
  const [selectedYaku, setSelectedYaku] = useState<Set<string>>(new Set(['riichi']));
  const [yakuhaiCount, setYakuhaiCount] = useState(1); // 役牌组数
  const [dora, setDora] = useState(0);

  const toggleYaku = (id: string) => {
    const next = new Set(selectedYaku)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedYaku(next);
  }

  useEffect(() => {
    onChange(selectedYaku, yakuhaiCount, dora);
  }, [onChange, selectedYaku, yakuhaiCount, dora]);

  return (
    <Card className="animate-ark-reveal" style={{ animationDelay: '80ms' }}>
      <CardHeader>
        <p className="ark-micro-label text-muted-foreground">02 / YAKU</p>
        <CardTitle className="text-base">役种选择</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {categories.map((cat) => (
          <div key={cat}>
            <h3 className="ark-micro-label mb-2 text-muted-foreground">{cat}</h3>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {YAKU_LIST.filter((y) => y.category === cat).map((y) => {
                const itemDisabled = disabled || (isOpen && !!y.closedOnly)
                const han = isOpen ? y.hanOpen : y.hanClosed
                return (
                  <div key={y.id} className={`flex items-center gap-2 ${itemDisabled ? 'opacity-40' : ''}`}>
                    <Checkbox id={y.id} disabled={itemDisabled}
                      checked={selectedYaku.has(y.id)}
                      onCheckedChange={() => toggleYaku(y.id)} />
                    <Label htmlFor={y.id} className="text-sm font-normal cursor-pointer flex-1">
                      {y.name}
                    </Label>
                    <Badge variant="secondary" className="font-mono">
                      {isOpen && y.hanOpen !== y.hanClosed ? `${y.hanOpen}翻↓` : `${han}翻`}
                    </Badge>
                  </div>
                )
              })}
            </div>
            {cat === '1翻' && selectedYaku.has('yakuhai') && (
              <div className="mt-2 ml-6 max-w-xs">
                <Counter label="役牌组数" value={yakuhaiCount} max={6} onChange={setYakuhaiCount} />
              </div>
            )}
          </div>
        ))}
        <Separator />
        <div className="max-w-xs">
          <Counter label="宝牌（ドラ）" hint="赤宝牌/里宝牌合计" value={dora} max={20} onChange={setDora} />
        </div>
      </CardContent>
    </Card>
  )
}
