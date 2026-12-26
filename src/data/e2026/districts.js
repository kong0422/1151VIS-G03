import { KEYS } from './polls'

// 2026 台北市長選舉：12 行政區實際開票（中選會；蔣萬安合計 781,665、沈伯洋合計 664,586）
// 中山區蔣萬安已採 12/1 更正後票數（第 929 投開票所抄錄錯誤，64,649 更正為 65,002）
// 來源：https://www.soft4fun.net/tech/news/2026-taipei-mayor-election-results.htm （更正前 12 區票數）
//       https://www.ettoday.net/news/20261201/3281750.htm （353 票更正）
// votes：[蔣萬安, 沈伯洋]；小候選人（郭璽、林志成、蕭文乾、唐新民）未納入，各區比例以兩人合計 100% 計算
// col/row：示意方塊圖位置（與 2022 相同，非真實邊界）
const RAW = [
  { name: '北投區', col: 1, row: 0, votes: [72583, 69269], g: 'tb' },
  { name: '士林區', col: 2, row: 0, votes: [76289, 79114], g: 'tb' },
  { name: '內湖區', col: 3, row: 0, votes: [88504, 70793], g: 'nn' },
  { name: '大同區', col: 1, row: 1, votes: [31847, 37959], g: 'zd' },
  { name: '中山區', col: 2, row: 1, votes: [65002, 61011], g: 'zd' },
  { name: '松山區', col: 3, row: 1, votes: [60489, 49134], g: 'sx' },
  { name: '南港區', col: 4, row: 1, votes: [37487, 30418], g: 'nn' },
  { name: '萬華區', col: 1, row: 2, votes: [54273, 47913], g: 'zw' },
  { name: '中正區', col: 2, row: 2, votes: [44775, 36377], g: 'zw' },
  { name: '大安區', col: 3, row: 2, votes: [88831, 69773], g: 'aw' },
  { name: '信義區', col: 4, row: 2, votes: [68802, 52979], g: 'sx' },
  { name: '文山區', col: 3, row: 3, votes: [92783, 59846], g: 'aw' }
]

// TVBS 民調中心 11/14–15 封關民調（有投票意願 N=1,252，±2.7pp）只公布「6 個分區」的結果，沒有 12 區各自的數字。
// poll：[蔣萬安, 沈伯洋, 未決定]（%）；share：該分區占樣本的比例（%），n 依此推算（約略值）
// 來源：TVBS 民調中心 2026-11-16 公布之報告 PDF（居住地區交叉表）
const TOTAL_N = 1252
const GROUPS = {
  zw: { name: '中正萬華', members: '中正區、萬華區', poll: [45, 42, 11], share: 13 },
  zd: { name: '中山大同', members: '中山區、大同區', poll: [43, 48, 9], share: 14 },
  sx: { name: '松山信義', members: '松山區、信義區', poll: [49, 39, 12], share: 15 },
  aw: { name: '大安文山', members: '大安區、文山區', poll: [48, 43, 8], share: 21 },
  tb: { name: '士林北投', members: '士林區、北投區', poll: [42, 49, 9], share: 22 },
  nn: { name: '內湖南港', members: '內湖區、南港區', poll: [48, 43, 10], share: 15 }
}

const lead = o => [...KEYS].sort((a, b) => o[b] - o[a])
const toShare = v => { const t = v[0] + v[1]; return { chiang: v[0] / t * 100, shen: v[1] / t * 100 } }
const moeOf = n => 1.96 * Math.sqrt(0.25 / n) * 100

// 先算每個分區（比較單位）
export const UNITS = Object.entries(GROUPS).map(([g, u]) => {
  const rows = RAW.filter(d => d.g === g)
  const votes = { chiang: rows.reduce((s, d) => s + d.votes[0], 0), shen: rows.reduce((s, d) => s + d.votes[1], 0) }
  const t = votes.chiang + votes.shen
  const share = { chiang: votes.chiang / t * 100, shen: votes.shen / t * 100 }
  const pollRaw = { chiang: u.poll[0], shen: u.poll[1] }
  const pollShare = toShare(u.poll)
  const sa = lead(share), sp = lead(pollShare)
  const n = Math.round(u.share / 100 * TOTAL_N)
  return {
    key: g, name: u.name, members: u.members, votes, share, n, moe: moeOf(n),
    leader: sa[0], margin: share[sa[0]] - share[sa[1]],
    pollRaw, pollShare, pollLeader: sp[0], pollUnd: u.poll[2], mismatch: sp[0] !== sa[0]
  }
})

// 12 個行政區：實際開票用各區自己的數字；民調推估沿用所屬分區的數字
export const DISTRICTS = RAW.map(d => {
  const u = UNITS.find(x => x.key === d.g)
  const t = d.votes[0] + d.votes[1]
  const votes = { chiang: d.votes[0], shen: d.votes[1] }
  const share = { chiang: d.votes[0] / t * 100, shen: d.votes[1] / t * 100 }
  const sa = lead(share)
  return {
    name: d.name, col: d.col, row: d.row, votes, share, n: u.n, unitName: u.name, unitMembers: u.members,
    leader: sa[0], margin: share[sa[0]] - share[sa[1]],
    pollRaw: u.pollRaw, pollShare: u.pollShare, pollLeader: u.pollLeader, pollUnd: u.pollUnd,
    moe: u.moe, mismatch: u.mismatch   // 以「分區」層級比較民調與實際
  }
})

export const POLL_SRC = { short: 'TVBS', full: 'TVBS 民調中心', field: '11/14–15', unitLabel: '分區', approxN: true }

export const DISTRICT_META = {
  sub: '2026 台北市長選舉｜12 行政區實際開票 vs TVBS 民調（11/14–15 訪問）的分區推估（TVBS 只公布 6 個分區）',
  baseNote: '藍營優勢區（文山、大安、內湖）與綠營領先區（大同、士林）的基本盤差異。',
  sumLabel: '兩人合計',
  figPoll: '民調推估（TVBS 6 分區，兩人合計＝100%）',
  figActual: '實際開票（兩人合計＝100%）',
  tableTitle: '民調領先 vs 實際領先（以 TVBS 6 個分區為單位）'
}

// ===== 民調來源 2：信民協會 9/16–18 的 12 行政區民調 =====
// 台北市信民兩岸研究協會委託（戴立安設計與分析）、畢肯市場研究公司電話訪問，有效樣本 1,076（市話 752＋手機 324），±3.0%
// 這是封關前兩個多月的民調，不是最後一次；報導沒有提供各區樣本數與未表態比例
// 來源：三立新聞網 2026-09-22 報導 https://www.setn.com/news/1911109
const SHINMIN = {
  北投區: [43.1, 34.6], 士林區: [37.0, 52.2], 南港區: [41.4, 45.9], 內湖區: [36.3, 42.2],
  松山區: [48.1, 31.6], 信義區: [49.3, 25.3], 中山區: [35.0, 46.3], 大同區: [47.3, 31.5],
  中正區: [42.3, 44.2], 萬華區: [39.0, 49.7], 大安區: [43.2, 44.3], 文山區: [43.2, 35.8]
}
const SM_DISTRICTS = DISTRICTS.map(d => {
  const v = SHINMIN[d.name]
  const pollRaw = { chiang: v[0], shen: v[1] }
  const pollShare = toShare(v)
  const pl = lead(pollShare)[0]
  return { ...d, n: null, moe: null, unitName: d.name, unitMembers: null, pollRaw, pollShare, pollLeader: pl, pollUnd: 100 - v[0] - v[1], mismatch: pl !== d.leader }
})

export const SHINMIN_SOURCE = {
  key: 'shinmin', label: '信民協會 9/16–18（12 行政區）',
  DISTRICTS: SM_DISTRICTS, UNITS: SM_DISTRICTS,
  POLL_SRC: { short: '信民協會', full: '信民協會', field: '9/16–18（非封關民調）', unitLabel: '行政區', approxN: false },
  DISTRICT_META: {
    sub: '2026 台北市長選舉｜12 行政區實際開票 vs 信民協會民調（9/16–18 訪問，有效樣本 1,076）的分區推估',
    baseNote: DISTRICT_META.baseNote, sumLabel: '兩人合計',
    figPoll: '民調推估（信民協會 9/16–18，兩人合計＝100%）',
    figActual: '實際開票（兩人合計＝100%）',
    tableTitle: '民調領先 vs 實際領先（12 行政區）'
  }
}

export const TVBS_SOURCE = {
  key: 'tvbs', label: 'TVBS 封關民調 11/14–15（6 分區）',
  DISTRICTS, UNITS, POLL_SRC, DISTRICT_META
}
export const DISTRICT_SOURCES = [TVBS_SOURCE, SHINMIN_SOURCE]
