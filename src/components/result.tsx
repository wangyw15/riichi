import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { YAKUMAN_LIST, type ScoreResult } from '@/lib/mahjong'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export interface ResultData extends ScoreResult {
  fuDetail: string[]
}

export interface ResultCardProps {
  result: ResultData
  yakuman: string | null
  isTsumo: boolean
  isDealer: boolean
  isChiitoitsu: boolean
}

function CornerBrackets() {
  return (
    <>
      <span aria-hidden className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-primary" />
      <span aria-hidden className="absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-primary" />
      <span aria-hidden className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-primary" />
      <span aria-hidden className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-primary" />
    </>
  )
}

export function ResultCard({ result, yakuman, isTsumo, isDealer, isChiitoitsu }: ResultCardProps) {
  const total = isTsumo ? result.tsumoTotal : result.ronTotal
  const yakumanName = yakuman ? YAKUMAN_LIST.find((y) => y.id === yakuman)?.name : undefined

  return (
    <Card className="ark-grid-fine ring-primary/40">
      <CardHeader>
        <p className="ark-micro-label text-muted-foreground">00 / RESULT</p>
        <CardTitle className="text-base">
          <span className="flex-1">计算结果</span>
          {result.name && <Badge className="text-sm" data-morph="badge">{result.name}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {yakuman ? (
          <div className="ark-display py-2 text-center text-4xl font-bold tracking-[0.06em] text-primary">
            {yakumanName}
          </div>
        ) : (
          <div className="grid grid-cols-2 divide-x divide-border border border-border bg-muted/50">
            <div className="p-3 text-center">
              <div className="inline-block font-mono text-3xl font-bold tabular-nums" data-morph="han-num">{result.han}</div>
              <div className="ark-micro-label mx-auto mt-1 w-fit text-muted-foreground" data-morph="han-unit">翻 HAN</div>
            </div>
            <div className="p-3 text-center">
              <div className="inline-block font-mono text-3xl font-bold tabular-nums" data-morph="fu-num">{result.fu}</div>
              <div className="ark-micro-label mx-auto mt-1 w-fit text-muted-foreground" data-morph="fu-unit">符 FU</div>
            </div>
          </div>
        )}

        {result.han === 0 && !yakuman ? (
          <p className="py-4 text-center text-sm text-destructive">无役不能和了，请至少选择一个役种</p>
        ) : (
          <div className="relative border border-primary/30 bg-primary/5 p-5">
            <CornerBrackets />
            {isTsumo ? (
              <>
                <div className="text-center">
                  <div
                    key={total}
                    className="animate-ark-score inline-block font-mono text-5xl font-bold tabular-nums text-primary"
                    data-morph="score"
                  >
                    {total.toLocaleString()}
                  </div>
                  <div className="ark-micro-label mt-2 text-muted-foreground">自摸合计 TSUMO</div>
                </div>
                <Separator className="my-4" />
                <div className="text-center text-sm text-muted-foreground">
                  {isDealer ? (
                    <>每家支付 <span className="font-mono font-semibold tabular-nums text-foreground">{result.tsumoChildPay.toLocaleString()}</span></>
                  ) : (
                    <>庄家 <span className="font-mono font-semibold tabular-nums text-foreground">{result.tsumoDealerPay.toLocaleString()}</span>
                      {' / '}闲家 <span className="font-mono font-semibold tabular-nums text-foreground">{result.tsumoChildPay.toLocaleString()}</span></>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center">
                <div
                  key={total}
                  className="animate-ark-score inline-block font-mono text-5xl font-bold tabular-nums text-primary"
                  data-morph="score"
                >
                  {result.ronTotal.toLocaleString()}
                </div>
                <div className="ark-micro-label mt-2 text-muted-foreground">荣和 / 放铳者支付 RON</div>
              </div>
            )}
          </div>
        )}

        {!yakuman && result.fuDetail.length > 0 && !isChiitoitsu && (
          <div>
            <h4 className="ark-micro-label mb-1.5 text-muted-foreground">符明细 FU DETAIL</h4>
            <ul className="space-y-0.5 font-mono text-xs tabular-nums text-muted-foreground">
              {result.fuDetail.map((d, i) => <li key={i}>· {d}</li>)}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export interface MorphLayer {
  key: string // 对应卡片中 data-morph 的元素
  align: 'left' | 'right' // 顶栏中的停靠侧
  node: ReactNode // 与卡片中元素样式一致的节点
  trailing?: ReactNode // 变形完成后淡出的附加内容（如 自摸/荣和）
  gapAfter?: number // 顶栏中与右侧相邻图层的间距
  alignWith?: string // 垂直方向与指定图层的底部对齐
}

interface MorphGeo {
  p: number
  left: number
  width: number
  height: number
  vw: number
  offsets: Record<string, { x: number; y: number; w: number; h: number }>
}

const BAR_HEIGHT = 56
const CARD_RADIUS = 0

export function ResultMorph({ bar, layers = [], children }: {
  bar?: ReactNode
  layers?: MorphLayer[]
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState<MorphGeo | null>(null)

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.height === 0) {
      setGeo(null)
      return
    }
    const offsets: MorphGeo['offsets'] = {}
    el.querySelectorAll('[data-morph]').forEach((m) => {
      const r = m.getBoundingClientRect()
      offsets[m.getAttribute('data-morph')!] = {
        x: r.left - rect.left, y: r.top - rect.top, w: r.width, h: r.height,
      }
    })
    const next: MorphGeo = {
      p: Math.min(1, Math.max(0, (rect.height - rect.bottom) / (rect.height - BAR_HEIGHT))),
      left: rect.left,
      width: rect.width,
      height: rect.height,
      vw: window.innerWidth,
      offsets,
    }
    setGeo((prev) =>
      prev &&
      Math.abs(prev.p - next.p) < 0.002 &&
      prev.left === next.left &&
      prev.width === next.width &&
      prev.height === next.height &&
      prev.vw === next.vw &&
      JSON.stringify(prev.offsets) === JSON.stringify(next.offsets)
        ? prev
        : next
    )
  }, [])

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0
          measure()
        })
      }
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [measure])

  useEffect(() => {
    measure()
  })

  const show = !!geo && geo.p > 0

  const rightEndX = new Map<string, number>()
  if (geo) {
    const rightLayers = layers.filter((l) => l.align === 'right' && geo.offsets[l.key])
    let totalW = 0
    rightLayers.forEach((l, i) => {
      totalW += geo.offsets[l.key].w + (i < rightLayers.length - 1 ? (l.gapAfter ?? 4) : 0)
    })
    let cursor = geo.vw - 16 - totalW
    for (const l of rightLayers) {
      rightEndX.set(l.key, cursor)
      cursor += geo.offsets[l.key].w + (l.gapAfter ?? 4)
    }
  }

  return (
    <>
      <div ref={ref}>{children}</div>
      {show && (
        <div
          className="fixed top-0 z-50 overflow-hidden border-b border-border bg-background text-foreground"
          style={{
            left: geo.left * (1 - geo.p),
            width: geo.width + (geo.vw - geo.width) * geo.p,
            height: geo.height + (BAR_HEIGHT - geo.height) * geo.p,
            borderRadius: CARD_RADIUS * (1 - geo.p),
            boxShadow: `0 10px 15px -3px rgb(0 0 0 / ${0.1 * geo.p}), 0 4px 6px -4px rgb(0 0 0 / ${0.1 * geo.p})`,
            pointerEvents: geo.p >= 1 ? 'auto' : 'none',
          }}
        >
          <style>{layers.map((l) => `.morph-copy [data-morph="${l.key}"]{visibility:hidden}`).join('\n')}</style>
          <div
            style={{ opacity: 1 - geo.p }}
            className="morph-copy [&_[data-slot=card]]:shadow-none [&_[data-slot=card]]:ring-0"
          >
            {children}
          </div>
          {bar && (
            <div className="absolute inset-0 flex items-center gap-3 px-4" style={{ opacity: geo.p }}>
              {bar}
            </div>
          )}
          {layers.map((l) => {
            const o = geo.offsets[l.key]
            if (!o) return null
            const endX = l.align === 'left' ? 16 : (rightEndX.get(l.key) ?? 16)
            const ref = l.alignWith ? geo.offsets[l.alignWith] : undefined
            const endY = ref
              ? (BAR_HEIGHT - ref.h) / 2 + (ref.h - o.h)
              : (BAR_HEIGHT - o.h) / 2
            return (
              <div
                key={l.key}
                className="absolute left-0 top-0 flex items-baseline gap-2 whitespace-nowrap"
                style={{
                  transform: `translate(${o.x + (endX - o.x) * geo.p}px, ${o.y + (endY - o.y) * geo.p}px)`,
                }}
              >
                {l.node}
                {l.trailing && <span style={{ opacity: geo.p }}>{l.trailing}</span>}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

export function MobileResult(props: ResultCardProps) {
  const { result, yakuman, isTsumo } = props
  const noYaku = result.han === 0 && !yakuman
  const total = isTsumo ? result.tsumoTotal : result.ronTotal

  const layers: MorphLayer[] = noYaku
    ? []
    : [
        {
          key: 'score',
          align: 'left',
          node: <div className="text-3xl font-bold font-mono text-primary">{total.toLocaleString()}</div>,
          trailing: <span className="text-xs text-muted-foreground">{isTsumo ? '自摸' : '荣和'}</span>,
        },
        ...(result.name
          ? [{ key: 'badge', align: 'right' as const, node: <Badge className="text-sm">{result.name}</Badge> }]
          : [
              {
                key: 'han-num',
                align: 'right' as const,
                gapAfter: 2,
                node: <div className="text-2xl font-bold font-mono inline-block">{result.han}</div>,
              },
              {
                key: 'han-unit',
                align: 'right' as const,
                gapAfter: 10,
                alignWith: 'han-num',
                node: <div className="text-xs text-muted-foreground w-fit">翻</div>,
              },
              {
                key: 'fu-num',
                align: 'right' as const,
                gapAfter: 2,
                node: <div className="text-2xl font-bold font-mono inline-block">{result.fu}</div>,
              },
              {
                key: 'fu-unit',
                align: 'right' as const,
                alignWith: 'fu-num',
                node: <div className="text-xs text-muted-foreground w-fit">符</div>,
              },
            ]),
      ]

  return (
    <div className="lg:hidden">
      <ResultMorph
        bar={noYaku ? <span className="text-sm text-destructive">无役不能和了</span> : undefined}
        layers={layers}
      >
        <ResultCard {...props} />
      </ResultMorph>
    </div>
  )
}
