import { useCallback, useMemo, useState } from 'react'
import { YAKU_LIST, YAKUMAN_LIST, calcScore, calcYakuman } from '@/lib/mahjong'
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
  const [resetKey, setResetKey] = useState(0)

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
    setResetKey((k) => k + 1)
  }

  const total = isTsumo ? result.tsumoTotal : result.ronTotal

  return (
    <div className="relative min-h-screen bg-background">
      {/* 舞台层：工程网格 + 蓝图斜线 + 裁剪水印 */}
      <div aria-hidden className="ark-grid pointer-events-none fixed inset-0" />
      <div aria-hidden className="ark-blueprint pointer-events-none fixed inset-0 opacity-60" />
      <div
        aria-hidden
        className="ark-display pointer-events-none fixed -right-8 top-24 hidden select-none text-[14rem] font-bold text-foreground/4 lg:block"
      >
        MAHJONG
      </div>

      {/* 黑色边缘顶栏 */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
          <div className="flex items-center gap-3">
            <span aria-hidden className="block size-3 bg-primary" />
            <div className="leading-none">
              <div className="ark-display text-lg font-bold tracking-[0.12em]">RIICHI</div>
              <div className="ark-micro-label mt-0.5 text-muted-foreground">SCORE CALC / 日麻点数计算器</div>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-5">
            <dl className="hidden items-center gap-5 font-mono text-xs md:flex">
              <div className="flex items-baseline gap-1.5">
                <dt className="ark-micro-label text-muted-foreground">SEAT</dt>
                <dd className="tabular-nums">{isDealer ? '庄家' : '闲家'}</dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="ark-micro-label text-muted-foreground">HAND</dt>
                <dd className="tabular-nums">{isOpen ? '副露' : '门清'}</dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="ark-micro-label text-muted-foreground">WIN</dt>
                <dd className="tabular-nums">{isTsumo ? '自摸' : '荣和'}</dd>
              </div>
            </dl>
            <Button variant="outline" onClick={reset} aria-label="重置全部选项">
              <RotateCcw className="mr-1.5" />重置
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 lg:pb-16">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 左列：状态 + 役种 */}
          <div className="space-y-6 lg:col-span-2">
            {/* 移动端：点数结果置顶，滚动时变形为顶栏 */}
            <MobileResult result={result} yakuman={yakuman} isTsumo={isTsumo} isDealer={isDealer} isChiitoitsu={isChiitoitsu} />

            <Card className="animate-ark-reveal">
              <CardHeader>
                <p className="ark-micro-label text-muted-foreground">01 / STATUS</p>
                <CardTitle className="text-base">和了状态</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-x-10 gap-y-4">
                <div className="space-y-2">
                  <Label className="ark-micro-label text-muted-foreground">身份 / SEAT</Label>
                  <Segment options={[{ value: 'child', label: '闲家（子）' }, { value: 'dealer', label: '庄家（亲）' }]}
                    value={isDealer ? 'dealer' : 'child'} onChange={(v) => setIsDealer(v === 'dealer')} />
                </div>
                <div className="space-y-2">
                  <Label className="ark-micro-label text-muted-foreground">门前 / HAND</Label>
                  <Segment options={[{ value: 'closed', label: '门清' }, { value: 'open', label: '副露' }]}
                    value={isOpen ? 'open' : 'closed'} onChange={(v) => setIsOpen(v === 'open')} />
                </div>
                <div className="space-y-2">
                  <Label className="ark-micro-label text-muted-foreground">和了 / WIN</Label>
                  <Segment options={[{ value: 'ron', label: '荣和' }, { value: 'tsumo', label: '自摸' }]}
                    value={isTsumo ? 'tsumo' : 'ron'} onChange={(v) => setIsTsumo(v === 'tsumo')} />
                </div>
              </CardContent>
            </Card>

            <YakuSelect
              key={`yaku-${resetKey}`}
              isOpen={isOpen}
              disabled={!!yakuman}
              onChange={onYakuChange}
            />

            <YakumanSelect key={`yakuman-${resetKey}`} isOpen={isOpen} onChange={setYakuman} />

            {/* 符计算 */}
            <FuSelect
              key={`fu-${resetKey}`}
              isOpen={isOpen}
              isTsumo={isTsumo}
              isPinfu={isPinfu}
              isChiitoitsu={isChiitoitsu}
              disabled={!!yakuman}
              onChange={onFuChange}
            />
          </div>

          {/* 右列：结果 */}
          <div className="space-y-6 self-start lg:sticky lg:top-20">
            <div className="max-lg:hidden">
              <ResultCard result={result} yakuman={yakuman} isTsumo={isTsumo} isDealer={isDealer} isChiitoitsu={isChiitoitsu} />
            </div>

            <Card>
              <CardHeader>
                <p className="ark-micro-label text-muted-foreground">05 / TABLE</p>
                <CardTitle className="text-sm">点数速查（{isDealer ? '庄家' : '闲家'}{isTsumo ? '・自摸合计' : '・荣和'}）</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-1 text-left">翻＼符</th>
                      {[20, 25, 30, 40, 50].map((f) => <th key={f} className="py-1 text-right">{f}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4].map((h) => (
                      <tr key={h} className="border-b border-border last:border-0">
                        <td className="py-1">{h}翻</td>
                        {[20, 25, 30, 40, 50].map((f) => {
                          const s = calcScore(h, f, isDealer)
                          const v = isTsumo ? s.tsumoTotal : s.ronTotal
                          const hl = h === result.han && f === result.fu && !yakuman
                          const text = v >= 12000 && isDealer ? v / 1000 + 'k' : v.toLocaleString()
                          return (
                            <td key={f} className="py-1 text-right">
                              {hl
                                ? <span className="-mx-1.5 inline-block bg-primary/15 px-1.5 font-bold text-primary">{text}</span>
                                : text}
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
      </main>

      {/* 底部状态基线（桌面端） */}
      <footer className="fixed inset-x-0 bottom-0 z-40 hidden border-t border-border bg-background/90 backdrop-blur-sm lg:block">
        <div className="mx-auto flex h-10 max-w-7xl items-center gap-6 px-4 font-mono text-xs tabular-nums">
          <span className="ark-micro-label text-muted-foreground">READOUT</span>
          <span aria-hidden className="block h-3 w-px bg-border" />
          {yakuman ? (
            <span className="text-primary">役满 {YAKUMAN_LIST.find((y) => y.id === yakuman)?.name}</span>
          ) : (
            <>
              <span>役种 <span className="text-primary">{selectedYaku.size}</span></span>
              <span><span className="text-primary">{result.han}</span> 翻</span>
              <span><span className="text-primary">{result.fu}</span> 符</span>
            </>
          )}
          <span className="ml-auto">
            {result.han === 0 && !yakuman
              ? <span className="text-destructive">无役不能和了</span>
              : <>TOTAL <span className="text-sm font-bold text-primary">{total.toLocaleString()}</span></>}
          </span>
        </div>
      </footer>
    </div>
  )
}
