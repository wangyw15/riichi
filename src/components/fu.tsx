import { useEffect, useState } from 'react'
import { calcFu, type FuInput } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Counter } from '@/components/yaku'
import { Segment } from './ui/segment'

const initialFu = {
  shuntsu: 0, ankouChunchan: 0, ankouYaochu: 0, minkouChunchan: 0, minkouYaochu: 0,
  ankanChunchan: 0, ankanYaochu: 0, minkanChunchan: 0, minkanYaochu: 0,
  pairType: 'normal' as FuInput['pairType'],
  waitType: 'ryanmen' as FuInput['waitType'],
}

export function FuSelect({ isOpen, isTsumo, isPinfu, isChiitoitsu, disabled, onChange }: {
  isOpen: boolean
  isTsumo: boolean
  isPinfu: boolean
  isChiitoitsu: boolean
  disabled?: boolean
  onChange: (fu: number, detail: string[]) => void
}) {
  const [fuState, setFuState] = useState(initialFu)

  const setFu = (patch: Partial<typeof initialFu>) => setFuState((s) => ({ ...s, ...patch }))

  useEffect(() => {
    const { fu, detail } = calcFu({ isOpen, isTsumo, isPinfu, isChiitoitsu, ...fuState })
    onChange(fu, detail)
  }, [onChange, isOpen, isTsumo, isPinfu, isChiitoitsu, fuState])

  return (
    <Card className={`animate-ark-reveal ${disabled ? 'pointer-events-none opacity-40' : ''}`} style={{ animationDelay: '240ms' }}>
      <CardHeader>
        <p className="ark-micro-label text-muted-foreground">04 / FU</p>
        <CardTitle className="text-base">符计算（牌型构成）</CardTitle>
      </CardHeader>
      <CardContent>
        {isChiitoitsu ? (
          <p className="text-sm text-muted-foreground">已选择七对子，符数固定为 25 符。</p>
        ) : isPinfu ? (
          <p className="text-sm text-muted-foreground">已选择平和，符数固定为 {isTsumo ? 20 : 30} 符。</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-x-8">
            <div>
              <h4 className="ark-micro-label mb-1 text-muted-foreground">刻子</h4>
              <Counter label="明刻（中张）" hint="2符" value={fuState.minkouChunchan} onChange={(v) => setFu({ minkouChunchan: v })} />
              <Counter label="明刻（幺九）" hint="4符" value={fuState.minkouYaochu} onChange={(v) => setFu({ minkouYaochu: v })} />
              <Counter label="暗刻（中张）" hint="4符" value={fuState.ankouChunchan} onChange={(v) => setFu({ ankouChunchan: v })} />
              <Counter label="暗刻（幺九）" hint="8符" value={fuState.ankouYaochu} onChange={(v) => setFu({ ankouYaochu: v })} />
              <h4 className="ark-micro-label mb-1 mt-3 text-muted-foreground">杠子</h4>
              <Counter label="明杠（中张）" hint="8符" value={fuState.minkanChunchan} max={2} onChange={(v) => setFu({ minkanChunchan: v })} />
              <Counter label="明杠（幺九）" hint="16符" value={fuState.minkanYaochu} max={2} onChange={(v) => setFu({ minkanYaochu: v })} />
              <Counter label="暗杠（中张）" hint="16符" value={fuState.ankanChunchan} max={2} onChange={(v) => setFu({ ankanChunchan: v })} />
              <Counter label="暗杠（幺九）" hint="32符" value={fuState.ankanYaochu} max={2} onChange={(v) => setFu({ ankanYaochu: v })} />
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="ark-micro-label text-muted-foreground">雀头（对子）</Label>
                <Segment options={[
                  { value: 'normal', label: '数牌/客风（0符）' },
                  { value: 'yakuhai', label: '役牌（2符）' },
                  { value: 'doublewind', label: '连风（4符）' },
                ]} value={fuState.pairType} onChange={(v) => setFu({ pairType: v })} />
              </div>
              <div className="space-y-2">
                <Label className="ark-micro-label text-muted-foreground">听牌形式</Label>
                <Segment options={[
                  { value: 'ryanmen', label: '两面/双碰（0符）' },
                  { value: 'kanchan', label: '嵌张/边张/单骑（2符）' },
                ]}
                  value={['kanchan', 'penchan', 'tanki'].includes(fuState.waitType) ? 'kanchan' : 'ryanmen'}
                  onChange={(v) => setFu({ waitType: v })} />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                顺子不计符。底符 20 符自动计入；自摸 +2 符、门清荣和 +10 符已根据和了状态自动计算。
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
