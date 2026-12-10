// 來源：台灣民意基金會 2022-11-10 記者會書面資料（訪問 11/5–7，有效樣本 1,069，市話＋手機雙底冊，已加權）
// https://www.tpof.org/wp-content/uploads/2022/11/20221110-TPOF-%E8%A8%98%E8%80%85%E6%9C%83%E6%9B%B8%E9%9D%A2%E8%B3%87%E6%96%99.pdf
// 每列原始格式：[陳時中, 蔣萬安, 黃珊珊, 還不能決定, 不知道]（橫%，各列合計 100%）
export const N = 1061                       // 有效回答（交叉表合計列）
export const OVERALL = { chen: 22.0, chiang: 30.1, huang: 26.8, und: 21.1 }  // und＝未決定 12.0＋不知道 9.1

const row = (label, n, [chen, chiang, huang, u1, u2]) =>
  ({ label, n, pct: { chiang, chen, huang, und: +(u1 + u2).toFixed(1) } })

export const DIMS = [
  { key: 'gender', label: '性別', rows: [
    row('男性', 492, [22.4, 34.9, 26.1, 9.6, 7.0]),
    row('女性', 569, [21.7, 25.9, 27.5, 14.0, 11.0])] },
  { key: 'age', label: '年齡層', rows: [
    row('20–24 歲', 63, [9.5, 8.3, 65.6, 16.6, 0.0]),
    row('25–34 歲', 143, [14.2, 23.1, 40.4, 7.3, 14.9]),
    row('35–44 歲', 189, [19.4, 30.2, 37.1, 5.6, 7.7]),
    row('45–54 歲', 187, [15.0, 29.6, 25.9, 17.8, 11.6]),
    row('55–64 歲', 194, [24.4, 36.9, 25.5, 9.2, 4.0]),
    row('65 歲以上', 279, [34.0, 33.4, 5.8, 15.4, 11.3])] },
  { key: 'edu', label: '教育程度', rows: [
    row('小學及以下', 86, [34.8, 27.8, 3.6, 13.5, 20.2]),
    row('初中、國中', 85, [29.0, 21.6, 22.6, 18.8, 8.0]),
    row('高中、高職', 262, [22.2, 35.9, 24.0, 14.1, 3.8]),
    row('專科', 129, [18.6, 34.6, 21.8, 14.3, 10.7]),
    row('大學及以上', 495, [19.2, 27.5, 34.7, 8.7, 9.9])] },
  { key: 'party', label: '政黨傾向', rows: [
    row('民進黨支持者', 224, [72.8, 2.7, 15.6, 7.2, 1.7]),
    row('國民黨支持者', 216, [1.1, 84.2, 6.5, 2.9, 5.3]),
    row('民眾黨支持者', 211, [5.2, 28.0, 59.4, 2.8, 4.5]),
    row('時代力量支持者', 32, [27.1, 17.1, 47.7, 1.6, 6.5]),
    row('沒特別支持哪一黨（中性）', 310, [9.8, 17.0, 27.1, 28.3, 17.8])] }
]

// 樣本過少的政黨傾向分類，歸併為「其它政黨支持者」（潛在動搖票圖使用，明細顯示在 tooltip）
// 來源同上：TPOF 交叉表「政黨支持」；未列入的 4 類合計 68 人
const otherParts = [
  row('台灣基進', 18, [78.0, 0.0, 17.6, 0.0, 4.5]),
  row('親民黨', 12, [10.2, 48.7, 25.6, 10.4, 5.1]),
  row('其他政黨', 21, [8.5, 24.6, 21.9, 20.2, 24.8]),
  row('政黨傾向回答「不知道」', 17, [7.6, 13.5, 3.0, 28.4, 47.5])
]
const nOther = otherParts.reduce((a, p) => a + p.n, 0)
const wavg = k => +(otherParts.reduce((a, p) => a + p.pct[k] * p.n, 0) / nOther).toFixed(1)
export const PARTY_OTHER = {
  label: '其它政黨支持者',
  n: nOther,
  pct: { chiang: wavg('chiang'), chen: wavg('chen'), huang: wavg('huang'), und: wavg('und') },
  parts: otherParts
}

// 「佔全體未表態者的比例」＝該群體未表態人數 ÷ 全體未表態人數
export const swing = r => (r.pct.und * r.n) / (OVERALL.und * N) * 100

// TVBS 民調中心歷次台北市長民調的年齡層交叉分析（有投票意願者）
// 8/26、10/2：取自 TVBS 原始報告 PDF 表 2-1（10/2 這波訪問時間為 9/29–10/2）
//   https://cc.tvbs.com.tw/portal/file/poll_center/2022/20221004/077c771c5fb55fda6ef652a0716b118a.pdf
// 11/1、11/15：取自新聞報導（日期為報導日期，未核對訪問日期）
export const TREND_DEFAULT = ['20–29 歲：蔣萬安', '20–29 歲：陳時中', '20–29 歲：黃珊珊', '30–39 歲：黃珊珊']
export const TREND_NOTE = '20–29 歲對黃珊珊的支持度從 33% 一路升到封關前的 56%；30–39 歲對黃珊珊則在 11/1 大幅下滑，同期蔣萬安、陳時中回升。'
export const TREND_LEGEND = '顏色＝候選人（藍：蔣萬安、綠：陳時中、黃：黃珊珊）；實線＝20–29 歲，虛線＝30–39 歲。'
export const VOTER_META = {
  sub: '2022 台北市長選舉｜台灣民意基金會民調（11/5–7，n=1,069）的交叉分析',
  undLabel: '還不能決定＋不知道',
  trendTitle: '支持傾向的轉變：TVBS 年齡層趨勢'
}
export const TREND_X = ['8/26', '10/2', '11/1', '11/15']
export const TREND = [
  { name: '20–29 歲：黃珊珊', color: 'var(--c3)', dash: null, y: [33, 35, 43, 56] },
  { name: '20–29 歲：蔣萬安', color: 'var(--c1)', dash: null, y: [28, 27, 21, 16] },
  { name: '20–29 歲：陳時中', color: 'var(--c2)', dash: null, y: [33, 24, 21, 20] },
  { name: '30–39 歲：黃珊珊', color: 'var(--c3)', dash: '6 4', y: [47, 47, 28, 31] },
  { name: '30–39 歲：蔣萬安', color: 'var(--c1)', dash: '6 4', y: [17, 28, 32, 31] },
  { name: '30–39 歲：陳時中', color: 'var(--c2)', dash: '6 4', y: [25, 20, 32, 25] }
]

const find = (key, test) => DIMS.find(d => d.key === key).rows.find(test)

// 第 3 頁摘要卡片與備註（內容依本選舉資料自動帶入數字）
export const voterKpis = () => {
  const neutral = find('party', r => r.label.startsWith('沒特別'))
  const tpp = find('party', r => r.label.startsWith('民眾黨'))
  const youngTop = DIMS.find(d => d.key === 'age').rows.filter(r => r.n >= 100).sort((a, b) => b.pct.huang - a.pct.huang)[0]
  return [
    { label: '全體尚未表態', value: `${OVERALL.und}%`, sub: `還不能決定＋不知道（n=${N}）`,
      tip: { title: '全體尚未表態', rows: [{ label: '還不能決定', value: '12.0%' }, { label: '不知道', value: '9.1%' }, { label: '合計', value: `${OVERALL.und}%` }], notes: ['台灣民意基金會 11/5–7，有效回答 n=1,061'] } },
    { label: '中性選民占全體未表態者', value: `${swing(neutral).toFixed(0)}%`, sub: `未表態比例 ${neutral.pct.und.toFixed(0)}%（n=${neutral.n}）`,
      tip: { title: '中性選民（沒特別支持哪一黨）', rows: [{ label: '該群未表態比例', value: `${neutral.pct.und}%` }, { label: '樣本數 n', value: `${neutral.n}` }, { label: '佔全體未表態者', value: `${swing(neutral).toFixed(1)}%` }], notes: ['佔比＝該群未表態比例 × n ÷（全體未表態比例 × 全體 n）'] } },
    { label: '民眾黨支持者：挺黃／挺蔣', value: `${tpp.pct.huang.toFixed(0)}% ／ ${tpp.pct.chiang.toFixed(0)}%`, sub: '黃珊珊的基本盤，也是蔣萬安的潛在票源',
      tip: { title: '民眾黨支持者的投票傾向', rows: [{ color: 'var(--c3)', label: '黃珊珊', value: `${tpp.pct.huang}%` }, { color: 'var(--c1)', label: '蔣萬安', value: `${tpp.pct.chiang}%` }, { color: 'var(--c2)', label: '陳時中', value: `${tpp.pct.chen}%` }, { label: '未表態', value: `${tpp.pct.und}%` }], notes: [`n=${tpp.n}`] } },
    { label: '黃珊珊支持最高年齡層（n≥100）', value: youngTop.label, sub: `${youngTop.pct.huang.toFixed(1)}%`,
      tip: { title: '各年齡層挺黃珊珊的比例（n≥100）', rows: DIMS.find(d => d.key === 'age').rows.filter(r => r.n >= 100).map(r => ({ label: r.label, value: `${r.pct.huang.toFixed(1)}%`, extra: `n=${r.n}` })), notes: ['20–24 歲 n=63（未達 100）未列入比較'] } }
  ]
}
export const voterNotes = () => {
  const neutral = find('party', r => r.label.startsWith('沒特別'))
  return [
    `<b>最大的動搖票是中性選民。</b>沒特別支持任何政黨的選民未表態比例高達 ${neutral.pct.und.toFixed(0)}%，貢獻了全體未表態者的 ${swing(neutral).toFixed(0)}%；已決定者中，他們略偏向黃珊珊（${neutral.pct.huang.toFixed(1)}%）。`,
    '<b>政黨傾向決定了大半的票。</b>民進黨、國民黨支持者分別有 72.8%、84.2% 挺自家候選人；民眾黨支持者有 59.4% 挺黃、28.0% 挺蔣，是兩人爭奪的對象。',
    '<b>年齡呈現明顯的世代分野。</b>25–44 歲黃珊珊領先，65 歲以上只有 5.8% 支持黃，陳時中與蔣萬安幾乎平分。',
    '<b>教育程度：</b>大學及以上黃珊珊領先（34.7%）；高中職、專科蔣萬安領先；小學及以下陳時中領先但未表態高達 33.7%。',
    '資料來源：台灣民意基金會 2022-11-10 記者會書面資料（交叉分析）；TVBS 民調中心歷次台北市長民調（新聞報導整理）。'
  ]
}
