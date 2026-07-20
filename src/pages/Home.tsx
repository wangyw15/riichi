import { useCallback, useMemo, useState } from 'react'
import { YAKU_LIST, calcScore, calcYakuman } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { YakuSelect } from '@/components/yaku'
import { FuSelect } from '@/components/fu'
import { YakumanSelect } from '@/components/yakuman'
import { Segment } from '@/components/ui/segment'

function calcYakuHan(selectedYaku: Set<string>, yakuhaiCount: number, dora: number, isOpen: boolean) {
  let han = 0
  for (const y of YAKU_LIST) {
    if (!selectedYaku.has(y.id)) continue
    if (y.id === 'yakuhai') {
      han += yakuhaiCount
      continue
    }
    han += isOpen ? y.hanOpen : y.hanClosed
  }
  return han + dora
}

export default function Home() {
  const [isDealer, setIsDealer] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isTsumo, setIsTsumo] = useState(false)
  const [selectedYaku, setSelectedYaku] = useState<Set<string>>(new Set(['riichi']))
  const [yakuhaiCount, setYakuhaiCount] = useState(1) // 役牌组数
  const [dora, setDora] = useState(0)
  const [yakuman, setYakuman] = useState<string | null>(null)
  const [fuData, setFuData] = useState<{ fu: number; detail: string[] }>({ fu: 30, detail: [] })

  const onFuChange = useCallback((fu: number, detail: string[]) => {
    setFuData((prev) =>
      prev.fu === fu && prev.detail.join() === detail.join() ? prev : { fu, detail }
    )
  }, [])

  const onYakuChange = (_selectedYaku: Set<string>, _yakuhaiCount: number, _dora: number) => {
    setSelectedYaku(_selectedYaku)
    setYakuhaiCount(_yakuhaiCount)
    setDora(_dora)
  }

  const isPinfu = selectedYaku.has('pinfu')
  const isChiitoitsu = selectedYaku.has('chitoitsu')

  const result = useMemo(() => {
    if (yakuman) {
      const r = calcYakuman(1, isDealer)
      return { ...r, fuDetail: [] as string[] }
    }
    const han = calcYakuHan(selectedYaku, yakuhaiCount, dora, isOpen)
    const r = calcScore(Math.max(han, 0), fuData.fu, isDealer)
    return { ...r, han, fu: fuData.fu, fuDetail: fuData.detail }
  }, [yakuman, isDealer, isOpen, selectedYaku, yakuhaiCount, dora, fuData])

  const reset = () => {
    setIsDealer(false); setIsOpen(false); setIsTsumo(false)
    setSelectedYaku(new Set(['riichi'])); setYakuhaiCount(1); setDora(0)
    setYakuman(null); setFuData({ fu: 30, detail: [] })
  }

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
                  <Segment options={[{ value: 'child', label: '闲家（子）' }, { value: 'dealer', label: '庄家（亲）' }]}
                    value={isDealer ? 'dealer' : 'child'} onChange={(v) => setIsDealer(v === 'dealer')} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">门前状态</Label>
                  <Segment options={[{ value: 'closed', label: '门清' }, { value: 'open', label: '副露' }]}
                    value={isOpen ? 'open' : 'closed'} onChange={(v) => setIsOpen(v === 'open')} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">和了方式</Label>
                  <Segment options={[{ value: 'ron', label: '荣和' }, { value: 'tsumo', label: '自摸' }]}
                    value={isTsumo ? 'tsumo' : 'ron'} onChange={(v) => setIsTsumo(v === 'tsumo')} />
                </div>
              </CardContent>
            </Card>

            <YakuSelect
              isOpen={isOpen}
              disabled={!!yakuman}
              onChange={onYakuChange}
            />

            <YakumanSelect isOpen={isOpen} onChange={setYakuman} />

            {/* 符计算 */}
            <FuSelect
              isOpen={isOpen}
              isTsumo={isTsumo}
              isPinfu={isPinfu}
              isChiitoitsu={isChiitoitsu}
              disabled={!!yakuman}
              onChange={onFuChange}
            />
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
