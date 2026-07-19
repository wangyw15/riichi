import { useMemo, useState } from 'react'
import {
  YAKU_LIST, YAKUMAN_LIST, calcFu, calcScore, calcYakuman,
  type FuInput,
} from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

type SegOption<T extends string> = { value: T; label: string }

function Seg<T extends string>({ options, value, onChange }: {
  options: SegOption<T>[]; value: T; onChange: (v: T) => void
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

function Counter({ label, value, onChange, max = 4, hint }: {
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
        <span className="w-6 text-center font-mono font-semibold">{value}</span>
        <Button size="icon" variant="outline" className="h-7 w-7" disabled={value >= max}
          onClick={() => onChange(value + 1)}><Plus className="h-3.5 w-3.5" /></Button>
      </div>
    </div>
  )
}

const initialFu = {
  shuntsu: 0, ankouChunchan: 0, ankouYaochu: 0, minkouChunchan: 0, minkouYaochu: 0,
  ankanChunchan: 0, ankanYaochu: 0, minkanChunchan: 0, minkanYaochu: 0,
  pairType: 'normal' as FuInput['pairType'],
  waitType: 'ryanmen' as FuInput['waitType'],
}

export default function Home() {
  const [isDealer, setIsDealer] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isTsumo, setIsTsumo] = useState(false)
  const [selectedYaku, setSelectedYaku] = useState<Set<string>>(new Set(['riichi']))
  const [yakuhaiCount, setYakuhaiCount] = useState(1) // 役牌组数
  const [dora, setDora] = useState(0)
  const [yakuman, setYakuman] = useState<string | null>(null)
  const [fuState, setFuState] = useState(initialFu)

  const setFu = (patch: Partial<typeof initialFu>) => setFuState((s) => ({ ...s, ...patch }))

  const toggleYaku = (id: string) => {
    setSelectedYaku((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const isPinfu = selectedYaku.has('pinfu')
  const isChiitoitsu = selectedYaku.has('chitoitsu')

  const result = useMemo(() => {
    if (yakuman) {
      const r = calcYakuman(1, isDealer)
      return { ...r, fuDetail: [] as string[] }
    }
    let han = 0
    for (const y of YAKU_LIST) {
      if (!selectedYaku.has(y.id)) continue
      if (y.id === 'yakuhai') {
        han += yakuhaiCount
        continue
      }
      han += isOpen ? y.hanOpen : y.hanClosed
    }
    han += dora
    const fuInput: FuInput = { isOpen, isTsumo, isPinfu, isChiitoitsu, ...fuState }
    const { fu, detail } = calcFu(fuInput)
    const r = calcScore(Math.max(han, 0), fu, isDealer)
    return { ...r, han, fu, fuDetail: detail }
  }, [yakuman, isDealer, isOpen, isTsumo, selectedYaku, yakuhaiCount, dora, fuState, isPinfu, isChiitoitsu])

  const reset = () => {
    setIsDealer(false); setIsOpen(false); setIsTsumo(false)
    setSelectedYaku(new Set(['riichi'])); setYakuhaiCount(1); setDora(0)
    setYakuman(null); setFuState(initialFu)
  }

  const categories = ['1翻', '2翻', '3翻', '6翻']

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-background dark:from-emerald-950/20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">🀄 日麻点数计算器</h1>
            <p className="text-muted-foreground mt-1 text-sm">选择役种与牌型，自动计算翻数、符数与最终点数</p>
          </div>
          <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4 mr-2" />重置</Button>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 左列：状态 + 役种 */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">和了状态</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-x-10 gap-y-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">身份</Label>
                  <Seg options={[{ value: 'child', label: '闲家（子）' }, { value: 'dealer', label: '庄家（亲）' }]}
                    value={isDealer ? 'dealer' : 'child'} onChange={(v) => setIsDealer(v === 'dealer')} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">门前状态</Label>
                  <Seg options={[{ value: 'closed', label: '门清' }, { value: 'open', label: '副露' }]}
                    value={isOpen ? 'open' : 'closed'} onChange={(v) => setIsOpen(v === 'open')} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">和了方式</Label>
                  <Seg options={[{ value: 'ron', label: '荣和' }, { value: 'tsumo', label: '自摸' }]}
                    value={isTsumo ? 'tsumo' : 'ron'} onChange={(v) => setIsTsumo(v === 'tsumo')} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg">役种选择</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                {categories.map((cat) => (
                  <div key={cat}>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">{cat}</h3>
                    <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                      {YAKU_LIST.filter((y) => y.category === cat).map((y) => {
                        const disabled = !!yakuman || (!!isOpen && !!y.closedOnly)
                        const han = isOpen ? y.hanOpen : y.hanClosed
                        return (
                          <div key={y.id} className={`flex items-center gap-2 ${disabled ? 'opacity-40' : ''}`}>
                            <Checkbox id={y.id} disabled={disabled}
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

            <Card>
              <CardHeader><CardTitle className="text-lg">役满（选择后忽略普通役）</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {YAKUMAN_LIST.map((y) => {
                    const disabled = !!isOpen && !!y.closedOnly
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

            {/* 符计算 */}
            <Card className={yakuman ? 'opacity-40 pointer-events-none' : ''}>
              <CardHeader><CardTitle className="text-lg">符计算（牌型构成）</CardTitle></CardHeader>
              <CardContent>
                {isChiitoitsu ? (
                  <p className="text-sm text-muted-foreground">已选择七对子，符数固定为 25 符。</p>
                ) : isPinfu ? (
                  <p className="text-sm text-muted-foreground">已选择平和，符数固定为 {isTsumo ? 20 : 30} 符。</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-x-8">
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground mb-1">刻子</h4>
                      <Counter label="明刻（中张）" hint="2符" value={fuState.minkouChunchan} onChange={(v) => setFu({ minkouChunchan: v })} />
                      <Counter label="明刻（幺九）" hint="4符" value={fuState.minkouYaochu} onChange={(v) => setFu({ minkouYaochu: v })} />
                      <Counter label="暗刻（中张）" hint="4符" value={fuState.ankouChunchan} onChange={(v) => setFu({ ankouChunchan: v })} />
                      <Counter label="暗刻（幺九）" hint="8符" value={fuState.ankouYaochu} onChange={(v) => setFu({ ankouYaochu: v })} />
                      <h4 className="text-xs font-semibold text-muted-foreground mt-3 mb-1">杠子</h4>
                      <Counter label="明杠（中张）" hint="8符" value={fuState.minkanChunchan} max={2} onChange={(v) => setFu({ minkanChunchan: v })} />
                      <Counter label="明杠（幺九）" hint="16符" value={fuState.minkanYaochu} max={2} onChange={(v) => setFu({ minkanYaochu: v })} />
                      <Counter label="暗杠（中张）" hint="16符" value={fuState.ankanChunchan} max={2} onChange={(v) => setFu({ ankanChunchan: v })} />
                      <Counter label="暗杠（幺九）" hint="32符" value={fuState.ankanYaochu} max={2} onChange={(v) => setFu({ ankanYaochu: v })} />
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">雀头（对子）</Label>
                        <Seg options={[
                          { value: 'normal', label: '数牌/客风（0符）' },
                          { value: 'yakuhai', label: '役牌（2符）' },
                          { value: 'doublewind', label: '连风（4符）' },
                        ]} value={fuState.pairType} onChange={(v) => setFu({ pairType: v })} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">听牌形式</Label>
                        <Seg options={[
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
          </div>

          {/* 右列：结果 */}
          <div className="space-y-6 lg:sticky lg:top-8 self-start">
            <Card className="border-primary/40 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  计算结果
                  {result.name && <Badge className="text-sm">{result.name}</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!yakuman && (
                  <div className="flex gap-4">
                    <div className="flex-1 rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold font-mono">{result.han}</div>
                      <div className="text-xs text-muted-foreground">翻</div>
                    </div>
                    <div className="flex-1 rounded-lg bg-muted p-3 text-center">
                      <div className="text-2xl font-bold font-mono">{result.fu}</div>
                      <div className="text-xs text-muted-foreground">符</div>
                    </div>
                  </div>
                )}

                {result.han === 0 && !yakuman ? (
                  <p className="text-sm text-destructive text-center py-4">无役不能和了，请至少选择一个役种</p>
                ) : (
                  <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 space-y-3">
                    {isTsumo ? (
                      <>
                        <div className="text-center">
                          <div className="text-3xl font-bold font-mono text-primary">{result.tsumoTotal.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground mt-1">自摸合计</div>
                        </div>
                        <Separator />
                        <div className="text-sm text-center text-muted-foreground">
                          {isDealer ? (
                            <>每家支付 <span className="font-mono font-semibold text-foreground">{result.tsumoChildPay.toLocaleString()}</span></>
                          ) : (
                            <>庄家 <span className="font-mono font-semibold text-foreground">{result.tsumoDealerPay.toLocaleString()}</span>
                              {' / '}闲家 <span className="font-mono font-semibold text-foreground">{result.tsumoChildPay.toLocaleString()}</span></>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="text-center">
                        <div className="text-3xl font-bold font-mono text-primary">{result.ronTotal.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground mt-1">荣和（放铳者支付）</div>
                      </div>
                    )}
                  </div>
                )}

                {!yakuman && result.fuDetail.length > 0 && !isChiitoitsu && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-1.5">符明细</h4>
                    <ul className="text-xs text-muted-foreground space-y-0.5 font-mono">
                      {result.fuDetail.map((d, i) => <li key={i}>· {d}</li>)}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">点数速查（{isDealer ? '庄家' : '闲家'}{isTsumo ? '・自摸合计' : '・荣和'}）</CardTitle></CardHeader>
              <CardContent>
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="text-muted-foreground border-b">
                      <th className="text-left py-1">翻＼符</th>
                      {[20, 25, 30, 40, 50].map((f) => <th key={f} className="text-right py-1">{f}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4].map((h) => (
                      <tr key={h} className="border-b last:border-0">
                        <td className="py-1">{h}翻</td>
                        {[20, 25, 30, 40, 50].map((f) => {
                          const s = calcScore(h, f, isDealer)
                          const v = isTsumo ? s.tsumoTotal : s.ronTotal
                          const hl = h === result.han && f === result.fu && !yakuman
                          return (
                            <td key={f} className={`text-right py-1 ${hl ? 'text-primary font-bold' : ''}`}>
                              {v >= 12000 && isDealer ? v / 1000 + 'k' : v.toLocaleString()}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
