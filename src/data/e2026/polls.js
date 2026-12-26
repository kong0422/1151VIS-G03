// ===== 2026 台北市長選舉（2026-11-28 投票）=====
// 兩強對決：蔣萬安（國民黨，現任）vs 沈伯洋（民進黨）。另有 4 位小候選人（郭璽、林志成、蕭文乾、唐新民），合計約 0.56%。
// 顏色沿用 2022 的政黨色：國民黨＝藍（--c1）、民進黨＝綠（--c2）

export const KEYS = ['chiang', 'shen']

export const CAND = {
  chiang: { name: '蔣萬安（國民黨）', plain: '蔣萬安', short: '蔣', color: 'var(--c1)' },
  shen:   { name: '沈伯洋（民進黨）', plain: '沈伯洋', short: '沈', color: 'var(--c2)' }
}

// 實際開票結果（中選會）：蔣 781,665 票（53.74%）、沈 664,586 票（45.69%）；投票率 72.14%，有效票 1,454,408
// 蔣萬安的票數經 12/1 更正（原 781,312 票、53.72%，中山區第 929 投開票所抄錄錯誤，差 353 票）；此處採更正後數字
export const ACTUAL = { chiang: 53.74, shen: 45.69 }

// 封關（11/18 0 時起不得公布民調）前各家最後一次公布的民調，共 6 家
// 來源：TVBS 新聞網〈2026六都市長封關民調懶人包〉 https://news.tvbs.com.tw/politics/4051705 （中國時報）
//       ETtoday〈5大封關民調比一比〉 https://www.ettoday.net/news/20261116/3273155.htm （ETtoday、國策智庫）
//       自由時報 https://news.ltn.com.tw/news/Taipei/breakingnews/5642236 （鋒燦傳媒、信民協會）；TVBS 為原始報告 PDF
// field：已查到訪問日期者填訪問日；其餘未查到，標示「封關前公布」
export const POLLS = [
  { name: '中國時報',         short: '中時',     field: '封關前公布', chiang: 44.1, shen: 37.1 },
  { name: 'ETtoday 民調雲',   short: 'ETtoday',  field: '11/13–15',   chiang: 48.1, shen: 42.0 },
  { name: 'TVBS 民調中心',    short: 'TVBS',     field: '11/14–15',   chiang: 46,   shen: 44 },
  { name: '信民協會',         short: '信民協會', field: '11/11–13',   chiang: 33.8, shen: 48.6 },
  { name: '新台灣國策智庫',   short: '國策智庫', field: '11/10–12',   chiang: 42.2, shen: 46.3 },
  { name: '鋒燦傳媒',         short: '鋒燦',     field: '11/4–9',     chiang: 43.0, shen: 44.7 }
]

export const META = {
  title: '民調預測準確度與「封關落差」分析',
  subtitle: '2026 台北市長選舉｜比較封關前各家最後一次公布的民調與實際開票結果',
  sumLabel: '兩人合計',
  actualNote: '兩人合計 99.43%，其餘 4 位候選人合計約 0.56%'
}
