import { useCallback, useMemo, useState } from 'react'
import { YAKU_LIST, calcScore, calcYakuman } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { YakuSelect } from '@/components/yaku'
import { FuSelect } from '@/components/fu'
import { YakumanSelect } from '@/components/yakuman'
import { MobileResult, ResultCard } from '@/components/result'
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
            {/* 移动端：点数结果置顶，滚动时变形为顶栏 */}
            <MobileResult result={result} yakuman={yakuman} isTsumo={isTsumo} isDealer={isDealer} isChiitoitsu={isChiitoitsu} />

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
            <div className="max-lg:hidden">
              <ResultCard result={result} yakuman={yakuman} isTsumo={isTsumo} isDealer={isDealer} isChiitoitsu={isChiitoitsu} />
            </div>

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
