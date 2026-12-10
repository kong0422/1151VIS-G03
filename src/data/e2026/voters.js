// 來源：TVBS 民調中心 2026 年 11 月封關民調（訪問 11/14–15，有效樣本 1,331，其中有投票意願者 N=1,252，±2.7pp）
// https://www-asset.tvbs.com.tw/uploads/opinion-polls/1555/1794815742_1511141_________________________________.pdf
// 原始報告各族群只提供「占樣本比例」與「蔣／沈／未決定」百分比（四捨五入到整數，各列合計約 98%–101%）。
// n ＝ 占樣本比例 × 1,252 推算的約略值，僅用來標示小樣本（＊）與計算動搖票貢獻度。
export const N = 1252
export const OVERALL = { chiang: 46, shen: 44, und: 10 }   // und＝未決定

const row = (label, share, [chiang, shen, und]) => ({ label, n: Math.round(share / 100 * N), pct: { chiang, shen, und } })

export const DIMS = [
  { key: 'gender', label: '性別', rows: [
    row('男性', 46, [46, 46, 8]),
    row('女性', 54, [45, 43, 12])] },
  { key: 'age', label: '年齡層', rows: [
    row('20–29 歲', 10, [33, 54, 12]),
    row('30–39 歲', 13, [37, 58, 5]),
    row('40–49 歲', 18, [47, 48, 5]),
    row('50–59 歲', 17, [59, 36, 5]),
    row('60–69 歲', 19, [50, 40, 11]),
    row('70 歲以上', 23, [42, 40, 18])] },
  { key: 'edu', label: '教育程度', rows: [
    row('國中以下', 12, [31, 42, 27]),
    row('高中職', 20, [51, 36, 13]),
    row('專科', 13, [50, 44, 6]),
    row('大學', 40, [46, 48, 5]),
    row('研究所以上', 16, [46, 48, 6])] },
  { key: 'region', label: '居住地區', rows: [
    row('中正萬華', 13, [45, 42, 11]),
    row('中山大同', 14, [43, 48, 9]),
    row('松山信義', 15, [49, 39, 12]),
    row('大安文山', 21, [48, 43, 8]),
    row('士林北投', 22, [42, 49, 9]),
    row('內湖南港', 15, [48, 43, 10])] },
  { key: 'party', label: '政黨傾向', rows: [
    row('民進黨支持者', 31, [2, 95, 3]),
    row('國民黨支持者', 29, [93, 5, 3]),
    row('民眾黨支持者', 9, [83, 10, 7]),
    row('中立（沒特別支持）', 24, [37, 40, 22]),
    row('其他政黨', 7, [27, 43, 30])] },
  { key: 'last', label: '上次（2022）投票對象', rows: [
    row('上次投蔣萬安', 45, [75, 19, 6]),
    row('上次投陳時中', 20, [2, 95, 3]),
    row('上次投黃珊珊', 16, [38, 53, 8]),
    row('上次投其他候選人', 1, [54, 19, 28]),
    row('上次沒投／廢票', 18, [26, 47, 27])] }
]

// 2026 沒有需要歸併的小分類
export const PARTY_OTHER = null

// 「佔全體未表態者的比例」＝該群體未表態人數 ÷ 全體未表態人數
export const swing = r => (r.pct.und * r.n) / (OVERALL.und * N) * 100

// TVBS 民調中心 2026 年歷次台北市長民調的年齡層交叉分析（有投票意願者）
// 取自 TVBS 11 月封關民調報告 PDF 之年齡層歷次趨勢表（5/26、10/7、10/31、11/15 四個時點）
export const TREND_X = ['5/26', '10/7', '10/31', '11/15']
export const TREND = [
  { name: '20–29 歲：蔣萬安', color: 'var(--c1)', dash: null, y: [60, 44, 40, 33] },
  { name: '20–29 歲：沈伯洋', color: 'var(--c2)', dash: null, y: [37, 52, 48, 54] },
  { name: '30–39 歲：蔣萬安', color: 'var(--c1)', dash: '6 4', y: [57, 54, 51, 37] },
  { name: '30–39 歲：沈伯洋', color: 'var(--c2)', dash: '6 4', y: [32, 37, 42, 58] }
]
export const TREND_DEFAULT = TREND.map(s => s.name)
export const TREND_NOTE = '20–29 歲對沈伯洋的支持度從 5/26 的 37% 升到封關前的 54%；30–39 歲更從 32% 升到 58%，同期對蔣萬安的支持降到 33%、37%。'
export const TREND_LEGEND = '顏色＝候選人（藍：蔣萬安、綠：沈伯洋）；實線＝20–29 歲，虛線＝30–39 歲。'
export const VOTER_META = {
  sub: '2026 台北市長選舉｜TVBS 民調中心封關民調（11/14–15，有投票意願者 N=1,252）的交叉分析；各族群 n 為依占比推算的約略值',
  undLabel: '未決定',
  trendTitle: '支持傾向的轉變：TVBS 年齡層趨勢'
}

const find = (key, test) => DIMS.find(d => d.key === key).rows.find(test)

export const voterKpis = () => {
  const neutral = find('party', r => r.label.startsWith('中立'))
  const y30 = find('age', r => r.label.startsWith('30–39'))
  const lastHuang = find('last', r => r.label === '上次投黃珊珊')
  return [
    { label: '全體尚未表態', value: `${OVERALL.und}%`, sub: `未決定（N=${N}）`,
      tip: { title: '全體尚未表態', rows: [{ color: 'var(--c1)', label: '蔣萬安', value: `${OVERALL.chiang}%` }, { color: 'var(--c2)', label: '沈伯洋', value: `${OVERALL.shen}%` }, { label: '未決定', value: `${OVERALL.und}%` }], notes: ['TVBS 11/14–15，有投票意願者 N=1,252'] } },
    { label: '中立選民占全體未表態者', value: `${swing(neutral).toFixed(0)}%`, sub: `未表態比例 ${neutral.pct.und.toFixed(0)}%（n≈${neutral.n}）`,
      tip: { title: '中立選民（沒特別支持哪一黨）', rows: [{ label: '該群未表態比例', value: `${neutral.pct.und}%` }, { label: '樣本數 n（推算）', value: `≈${neutral.n}` }, { label: '佔全體未表態者', value: `${swing(neutral).toFixed(1)}%` }], notes: ['佔比＝該群未表態比例 × n ÷（全體未表態比例 × 全體 N）；n 依占比推算'] } },
    { label: '上次投黃珊珊者：挺沈／挺蔣', value: `${lastHuang.pct.shen}% ／ ${lastHuang.pct.chiang}%`, sub: '2022 年黃珊珊的支持者，是這次兩人爭取的票源',
      tip: { title: '上次投黃珊珊者，這次的投票傾向', rows: [{ color: 'var(--c2)', label: '沈伯洋', value: `${lastHuang.pct.shen}%` }, { color: 'var(--c1)', label: '蔣萬安', value: `${lastHuang.pct.chiang}%` }, { label: '未決定', value: `${lastHuang.pct.und}%` }], notes: [`約佔樣本 16%（n≈${lastHuang.n}）`] } },
    { label: '30–39 歲：挺沈／挺蔣', value: `${y30.pct.shen}% ／ ${y30.pct.chiang}%`, sub: '領先 21 點，與 20–29 歲並列為沈伯洋領先最多的年齡層',
      tip: { title: '各年齡層：沈伯洋 − 蔣萬安', rows: DIMS.find(d => d.key === 'age').rows.map(r => ({ label: r.label, value: `${r.pct.shen - r.pct.chiang > 0 ? '+' : ''}${r.pct.shen - r.pct.chiang} 點`, extra: `沈 ${r.pct.shen}／蔣 ${r.pct.chiang}` })), notes: ['正值＝沈伯洋領先'] } }
  ]
}

export const voterNotes = () => {
  const neutral = find('party', r => r.label.startsWith('中立'))
  const old = find('age', r => r.label.startsWith('70'))
  const low = find('edu', r => r.label === '國中以下')
  return [
    `<b>最大的動搖票仍是中立選民。</b>中立選民未表態比例 ${neutral.pct.und}%，貢獻了全體未表態者的 ${swing(neutral).toFixed(0)}%；已表態者中，他們略偏向沈伯洋（${neutral.pct.shen}% 對 ${neutral.pct.chiang}%）。`,
    '<b>政黨傾向幾乎決定投票。</b>民進黨支持者 95% 挺沈、國民黨支持者 93% 挺蔣；民眾黨支持者有 83% 挺蔣、10% 挺沈，和 2022 年民眾黨支持者多數投給黃珊珊的情形不同。',
    '<b>上次投黃珊珊的選民分裂。</b>這群人有 53% 挺沈、38% 挺蔣、8% 未決定，是兩人拉鋸的關鍵；上次投蔣者 75% 續挺蔣，上次投陳者 95% 挺沈。',
    `<b>年齡呈現明顯的世代分野。</b>20–39 歲沈伯洋領先（54%、58%），50–59 歲蔣萬安領先 23 點（59% 對 36%）；70 歲以上未表態比例最高（${old.pct.und}%）。`,
    `<b>教育程度：</b>高中職、專科蔣萬安領先；大學與研究所沈伯洋領先 2 點；國中以下未表態高達 ${low.pct.und}%。`,
    '各族群的比例都是四捨五入後的整數，同一列加總不一定剛好 100%；「上次投其他候選人」樣本極少（＊），僅供參考。',
    '資料來源：TVBS 民調中心 2026 年 11 月封關民調報告（訪問 11/14–15；歷次趨勢為 5/26、10/7、10/31、11/15）。'
  ]
}
