// 日麻点数计算核心逻辑

export interface Yaku {
  id: string
  name: string
  hanClosed: number // 门清时的翻数
  hanOpen: number // 副露时的翻数（食下），0 表示门清限定
  closedOnly?: boolean
  category: string
  isYakuman?: boolean
}

export const YAKU_LIST: Yaku[] = [
  // 1翻
  { id: 'riichi', name: '立直', hanClosed: 1, hanOpen: 0, closedOnly: true, category: '1翻' },
  { id: 'tsumo', name: '门前清自摸和', hanClosed: 1, hanOpen: 0, closedOnly: true, category: '1翻' },
  { id: 'ippatsu', name: '一发', hanClosed: 1, hanOpen: 0, closedOnly: true, category: '1翻' },
  { id: 'pinfu', name: '平和', hanClosed: 1, hanOpen: 0, closedOnly: true, category: '1翻' },
  { id: 'iipeikou', name: '一杯口', hanClosed: 1, hanOpen: 0, closedOnly: true, category: '1翻' },
  { id: 'tanyao', name: '断幺九', hanClosed: 1, hanOpen: 1, category: '1翻' },
  { id: 'yakuhai', name: '役牌（白/发/中/场风/自风）', hanClosed: 1, hanOpen: 1, category: '1翻' },
  { id: 'rinshan', name: '岭上开花', hanClosed: 1, hanOpen: 1, category: '1翻' },
  { id: 'chankan', name: '抢杠', hanClosed: 1, hanOpen: 1, category: '1翻' },
  { id: 'haitei', name: '海底摸月 / 河底捞鱼', hanClosed: 1, hanOpen: 1, category: '1翻' },
  // 2翻
  { id: 'daburi', name: '双立直', hanClosed: 2, hanOpen: 0, closedOnly: true, category: '2翻' },
  { id: 'sanshoku_jun', name: '三色同顺', hanClosed: 2, hanOpen: 1, category: '2翻' },
  { id: 'sanshoku_kou', name: '三色同刻', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'ittsu', name: '一气通贯', hanClosed: 2, hanOpen: 1, category: '2翻' },
  { id: 'chitoitsu', name: '七对子', hanClosed: 2, hanOpen: 0, closedOnly: true, category: '2翻' },
  { id: 'toitoi', name: '对对和', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'sanankou', name: '三暗刻', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'sankantsu', name: '三杠子', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'honroutou', name: '混老头', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'shousangen', name: '小三元', hanClosed: 2, hanOpen: 2, category: '2翻' },
  { id: 'chanta', name: '混全带幺九', hanClosed: 2, hanOpen: 1, category: '2翻' },
  // 3翻
  { id: 'ryanpeikou', name: '二杯口', hanClosed: 3, hanOpen: 0, closedOnly: true, category: '3翻' },
  { id: 'junchan', name: '纯全带幺九', hanClosed: 3, hanOpen: 2, category: '3翻' },
  { id: 'honitsu', name: '混一色', hanClosed: 3, hanOpen: 2, category: '3翻' },
  // 6翻
  { id: 'chinitsu', name: '清一色', hanClosed: 6, hanOpen: 5, category: '6翻' },
]

export const YAKUMAN_LIST: Yaku[] = [
  { id: 'kokushi', name: '国士无双', hanClosed: 13, hanOpen: 0, closedOnly: true, category: '役满', isYakuman: true },
  { id: 'suuankou', name: '四暗刻', hanClosed: 13, hanOpen: 0, closedOnly: true, category: '役满', isYakuman: true },
  { id: 'daisangen', name: '大三元', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'shousuushii', name: '小四喜', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'daisuushii', name: '大四喜', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'tsuuiisou', name: '字一色', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'ryuuiisou', name: '绿一色', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'chinroutou', name: '清老头', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'chuuren', name: '九莲宝灯', hanClosed: 13, hanOpen: 0, closedOnly: true, category: '役满', isYakuman: true },
  { id: 'suukantsu', name: '四杠子', hanClosed: 13, hanOpen: 13, category: '役满', isYakuman: true },
  { id: 'tenhou', name: '天和 / 地和', hanClosed: 13, hanOpen: 0, closedOnly: true, category: '役满', isYakuman: true },
]

// ---------- 符计算 ----------

export interface FuInput {
  isOpen: boolean // 是否副露
  isTsumo: boolean
  isPinfu: boolean // 选择了平和役
  isChiitoitsu: boolean
  // 面子数量
  shuntsu: number // 顺子（不计明暗，0符）
  ankouChunchan: number // 暗刻 中张
  ankouYaochu: number // 暗刻 幺九
  minkouChunchan: number // 明刻 中张
  minkouYaochu: number // 明刻 幺九
  ankanChunchan: number // 暗杠 中张
  ankanYaochu: number // 暗杠 幺九
  minkanChunchan: number // 明杠 中张
  minkanYaochu: number // 明杠 幺九
  pairType: 'normal' | 'yakuhai' | 'doublewind' // 雀头
  waitType: 'ryanmen' | 'shanpon' | 'kanchan' | 'penchan' | 'tanki'
}

export function calcFu(input: FuInput): { fu: number; detail: string[] } {
  if (input.isChiitoitsu) {
    return { fu: 25, detail: ['七对子固定 25 符'] }
  }
  // 平和：门清荣和 30 符（20+10），自摸 20 符（自摸符不计）
  if (input.isPinfu) {
    if (input.isTsumo) {
      return { fu: 20, detail: ['平和自摸固定 20 符（底符20，自摸符不计）'] }
    }
    return { fu: 30, detail: ['平和荣和：底符 20 + 门清荣和 10 = 30 符'] }
  }

  const detail: string[] = []
  let fu = 20
  detail.push('底符 20')

  const melds: [string, number, number][] = [
    ['暗刻（中张）', input.ankouChunchan, 4],
    ['暗刻（幺九）', input.ankouYaochu, 8],
    ['明刻（中张）', input.minkouChunchan, 2],
    ['明刻（幺九）', input.minkouYaochu, 4],
    ['暗杠（中张）', input.ankanChunchan, 16],
    ['暗杠（幺九）', input.ankanYaochu, 32],
    ['明杠（中张）', input.minkanChunchan, 8],
    ['明杠（幺九）', input.minkanYaochu, 16],
  ]
  for (const [name, count, value] of melds) {
    if (count > 0) {
      fu += count * value
      detail.push(`${name} ×${count}：+${count * value}`)
    }
  }

  if (input.pairType === 'yakuhai') {
    fu += 2
    detail.push('役牌雀头：+2')
  } else if (input.pairType === 'doublewind') {
    fu += 4
    detail.push('连风雀头：+4')
  }

  if (['kanchan', 'penchan', 'tanki'].includes(input.waitType)) {
    fu += 2
    detail.push('嵌张/边张/单骑听牌：+2')
  }

  if (input.isTsumo) {
    fu += 2
    detail.push('自摸：+2')
  } else if (!input.isOpen) {
    fu += 10
    detail.push('门清荣和：+10')
  }

  // 副露的平和型食和（合计仍为20符）按30符计
  if (input.isOpen && !input.isTsumo && fu <= 20) {
    fu = 30
    detail.push('副露平和型食和，按 30 符计')
    return { fu, detail }
  }

  const rounded = Math.ceil(fu / 10) * 10
  if (rounded !== fu) detail.push(`进位：${fu} → ${rounded}`)
  return { fu: rounded, detail }
}

// ---------- 点数计算 ----------

export interface ScoreResult {
  name: string // 满贯/跳满…
  han: number
  fu: number
  base: number // 基本点 a
  // 和了方应收
  ronTotal: number
  tsumoDealerPay: number // 庄家支付
  tsumoChildPay: number // 闲家支付
  tsumoTotal: number
}

function limitName(han: number, fu: number): { name: string; base: number } {
  if (han >= 13) return { name: '累计役满', base: 8000 }
  if (han >= 11) return { name: '三倍满', base: 6000 }
  if (han >= 8) return { name: '倍满', base: 4000 }
  if (han >= 6) return { name: '跳满', base: 3000 }
  if (han >= 5) return { name: '满贯', base: 2000 }
  const a = fu * Math.pow(2, 2 + han)
  if (a >= 2000) return { name: '满贯', base: 2000 }
  return { name: '', base: a }
}

const ceil100 = (n: number) => Math.ceil(n / 100) * 100

export function calcScore(han: number, fu: number, isDealer: boolean): ScoreResult {
  const { name, base } = limitName(han, fu)
  let ronTotal: number
  let tsumoDealerPay: number
  let tsumoChildPay: number
  if (isDealer) {
    ronTotal = ceil100(base * 6)
    tsumoDealerPay = 0
    tsumoChildPay = ceil100(base * 2)
    return {
      name, han, fu, base,
      ronTotal,
      tsumoDealerPay,
      tsumoChildPay,
      tsumoTotal: tsumoChildPay * 3,
    }
  }
  ronTotal = ceil100(base * 4)
  tsumoDealerPay = ceil100(base * 2)
  tsumoChildPay = ceil100(base)
  return {
    name, han, fu, base,
    ronTotal,
    tsumoDealerPay,
    tsumoChildPay,
    tsumoTotal: tsumoDealerPay + tsumoChildPay * 2,
  }
}

// 役满点数
export function calcYakuman(multiplier: number, isDealer: boolean): ScoreResult {
  const base = 8000 * multiplier
  const name = multiplier === 1 ? '役满' : `${multiplier}倍役满`
  return calcScoreFromBase(name, base, isDealer)
}

function calcScoreFromBase(name: string, base: number, isDealer: boolean): ScoreResult {
  if (isDealer) {
    const child = ceil100(base * 2)
    return { name, han: 13, fu: 0, base, ronTotal: ceil100(base * 6), tsumoDealerPay: 0, tsumoChildPay: child, tsumoTotal: child * 3 }
  }
  const dealer = ceil100(base * 2)
  const child = ceil100(base)
  return { name, han: 13, fu: 0, base, ronTotal: ceil100(base * 4), tsumoDealerPay: dealer, tsumoChildPay: child, tsumoTotal: dealer + child * 2 }
}
