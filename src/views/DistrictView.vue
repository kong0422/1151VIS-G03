<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { mean } from 'd3'
import { election as E } from '../store/election'
import DistrictMap from '../components/DistrictMap.vue'
import StackedBars from '../components/StackedBars.vue'
import KpiCard from '../components/KpiCard.vue'

const isDev = import.meta.env.DEV
const title = '行政區選票基本盤與民調空間分異的對比'
const geoData = ref(null)   // 若有 public/data/taipei-districts.geojson 則載入真實邊界
const mapStyle = ref('geo')  // geo＝真實行政區邊界｜tile＝示意方塊圖
const geo = computed(() => (mapStyle.value === 'geo' ? geoData.value : null))
onMounted(async () => {
  try {
    const res = await fetch(import.meta.env.BASE_URL + 'data/taipei-districts.geojson')
    if (res.ok) geoData.value = await res.json()
  } catch { /* 沒有檔案就用示意方塊圖 */ }
})

const KEYS = computed(() => E.value.KEYS)
const CAND = computed(() => E.value.CAND)
// 民調來源：2022 只有一個；2026 有 TVBS（6 分區）與信民協會（12 行政區）兩個可切換
const srcIdx = ref(0)
watch(() => E.value, () => { srcIdx.value = 0 })
const S = computed(() => E.value.DISTRICT_SOURCES[srcIdx.value] || E.value.DISTRICT_SOURCES[0])
const DISTRICTS = computed(() => S.value.DISTRICTS)
const UNITS = computed(() => S.value.UNITS)
const DM = computed(() => S.value.DISTRICT_META)
const SRC = computed(() => S.value.POLL_SRC)

const mode = ref('leader')   // leader | 候選人代碼
watch(() => E.value, () => { mode.value = 'leader' })
const modes = computed(() => [{ k: 'leader', t: '各區領先者' }, ...KEYS.value.map(k => ({ k, t: `${CAND.value[k].short} 得票率` }))])

// 單一候選人：兩張圖共用同一套色階（跨民調與實際取最小、最大值）
const range = computed(() => {
  if (mode.value === 'leader') return null
  const vs = DISTRICTS.value.flatMap(d => [d.pollShare[mode.value], d.share[mode.value]])
  return [Math.min(...vs), Math.max(...vs)]
})
const op = v => 0.18 + 0.82 * ((v - range.value[0]) / (range.value[1] - range.value[0] || 1))

// ---- 方塊內 Treemap 與 tooltip 的資料 ----
const treeOf = (d, src) => KEYS.value.map(k => ({ key: k, short: CAND.value[k].short, color: CAND.value[k].color, value: src[k] }))
const pollTip = d => {
  const approx = SRC.value.approxN
  const where = approx ? `分區「${d.unitName}」（${d.unitMembers}）` : ''
  return {
    title: `${d.name}｜民調推估`,
    sub: d.n == null
      ? `${SRC.value.full} ${SRC.value.field}（報導未提供各區樣本數）`
      : `${SRC.value.full} ${SRC.value.field}${where ? '，' + where : ''}，n${approx ? '≈' : '='}${d.n}（95% 信賴區間約 ±${d.moe.toFixed(0)} 點）`,
    rows: KEYS.value.map(k => ({ color: CAND.value[k].color, label: CAND.value[k].name, value: `${d.pollShare[k].toFixed(1)}%`, extra: `原始 ${d.pollRaw[k].toFixed(1)}%` })),
    notes: [
      `未表態 ${d.pollUnd.toFixed(1)}%；已換算為${DM.value.sumLabel} 100%`,
      ...(approx ? ['TVBS 只公布分區數字，同分區的行政區共用同一組民調值；n 為依樣本占比推算'] : []),
      `民調領先：${CAND.value[d.pollLeader].name}；${approx ? '分區' : ''}實際領先：${CAND.value[approx ? UNITS.value.find(u => u.name === d.unitName).leader : d.leader].name}（${d.mismatch ? '不符' : '相符'}）`
    ]
  }
}
const actualTip = d => ({
  title: `${d.name}｜實際開票`,
  sub: `${DM.value.sumLabel}＝100%`,
  rows: KEYS.value.map(k => ({ color: CAND.value[k].color, label: CAND.value[k].name, value: `${d.share[k].toFixed(1)}%`, extra: `${d.votes[k].toLocaleString()} 票` })),
  notes: [`領先：${CAND.value[d.leader].name}，領先第二名 ${d.margin.toFixed(1)} 點`]
})

const pollCells = computed(() => DISTRICTS.value.map(d => mode.value === 'leader' ? {
  name: d.name, col: d.col, row: d.row, flag: d.mismatch,
  tree: treeOf(d, d.pollShare), sub: `${CAND.value[d.pollLeader].short} ${d.pollShare[d.pollLeader].toFixed(0)}%`, leaderColor: CAND.value[d.pollLeader].color, tip: pollTip(d)
} : {
  name: d.name, col: d.col, row: d.row, fill: CAND.value[mode.value].color, opacity: op(d.pollShare[mode.value]),
  flag: false, sub: `${d.pollShare[mode.value].toFixed(1)}%`, tip: pollTip(d)
}))
const actualCells = computed(() => DISTRICTS.value.map(d => mode.value === 'leader' ? {
  name: d.name, col: d.col, row: d.row, flag: false,
  tree: treeOf(d, d.share), sub: `${CAND.value[d.leader].short} ${d.share[d.leader].toFixed(0)}%`, leaderColor: CAND.value[d.leader].color, tip: actualTip(d)
} : {
  name: d.name, col: d.col, row: d.row, fill: CAND.value[mode.value].color, opacity: op(d.share[mode.value]),
  flag: false, sub: `${d.share[mode.value].toFixed(1)}%`, tip: actualTip(d)
}))

// 以「比較單位」計算：2022＝12 行政區；2026＝TVBS 的 6 個分區
const hit = computed(() => UNITS.value.filter(d => !d.mismatch).length)
const maeByCand = computed(() => KEYS.value.map(k => ({ k, v: mean(UNITS.value, d => Math.abs(d.pollShare[k] - d.share[k])) })))
const rows = computed(() => [...UNITS.value].sort((a, b) => b.share.chiang - a.share.chiang))
const hitTip = computed(() => ({
  title: `民調領先者 vs 實際領先者（${SRC.value.unitLabel}）`,
  rows: UNITS.value.map(u => ({ label: u.name, value: `民調${CAND.value[u.pollLeader].short}／實際${CAND.value[u.leader].short}`, extra: u.mismatch ? '不符' : '相符' })),
  notes: [SRC.value.approxN ? 'TVBS 只公布 6 個分區，故以分區（實際票數加總）比較。' : '以各行政區比較。']
}))
const maeTip = k => ({
  title: `${CAND.value[k].name}：各${SRC.value.unitLabel}誤差`,
  sub: '誤差＝民調（換算成合計 100%）− 實際得票率；平均絕對誤差＝各區誤差絕對值的平均',
  rows: [...UNITS.value].sort((a, b) => Math.abs(b.pollShare[k] - b.share[k]) - Math.abs(a.pollShare[k] - a.share[k]))
    .map(u => ({ label: u.name, value: `${f(u.pollShare[k] - u.share[k])} pp`, extra: `民調 ${u.pollShare[k].toFixed(1)}%／實際 ${u.share[k].toFixed(1)}%` }))
})
const barRows = computed(() => [...DISTRICTS.value])
const notes = computed(() => S.value.districtNotes(UNITS.value))
const f = v => (v > 0 ? '+' : '') + v.toFixed(1)

</script>

<template>
  <div>
    <h1>{{ title }}</h1>
    <p class="sub">{{ DM.sub }}</p>

    <section class="card">
      <div class="kpis">
        <KpiCard :label="`民調領先者與實際相符的${SRC.unitLabel}`" :value="`${hit} / ${UNITS.length}`" sub="虛線框＝不相符" :tip="hitTip" />
        <KpiCard v-for="m in maeByCand" :key="m.k" :label="`各區平均絕對誤差：${CAND[m.k].name}`" :value="`${m.v.toFixed(1)} pp`"
          :sub="`${UNITS.length} 個${SRC.unitLabel}的民調 vs 實際`" :tip="maeTip(m.k)" />
      </div>
    </section>

    <section class="card">
      <h2>雙圖並列：民調推估 vs 實際開票</h2>
      <p class="sub">{{ geo ? '已載入真實行政區邊界。' : '目前為示意方塊圖（位置大致依地理方位排列，非真實邊界）。' }}切換下方選項可改看各候選人的得票率分佈；滑鼠移到方塊上可看詳細數字。</p>
      <div v-if="E.DISTRICT_SOURCES.length > 1" class="tabs map-style" role="group" aria-label="民調來源"><button v-for="(s, i) in E.DISTRICT_SOURCES" :key="s.key" :class="{ on: srcIdx === i }" @click="srcIdx = i">民調來源：{{ s.label }}</button></div>
      <div v-if="geoData" class="tabs map-style" role="group" aria-label="地圖樣式"><button :class="{ on: mapStyle === 'geo' }" @click="mapStyle = 'geo'">真實邊界</button><button :class="{ on: mapStyle === 'tile' }" @click="mapStyle = 'tile'">示意方塊圖</button></div>
      <div class="tabs"><button v-for="m in modes" :key="m.k" :class="{ on: mode === m.k }" @click="mode = m.k">{{ m.t }}</button></div>
      <div class="legend"><span v-for="k in KEYS" :key="k"><i :style="{ background: CAND[k].color }"></i>{{ CAND[k].name }}</span></div>
      <div v-if="mode !== 'leader'" class="scale">
        <span>{{ CAND[mode].short }} 得票率　低 {{ range[0].toFixed(1) }}%</span>
        <span class="scale-bar" :style="{ background: CAND[mode].color, '--from': 0.18 }"></span>
        <span>高 {{ range[1].toFixed(1) }}%（兩張圖共用同一色階）</span>
      </div>
      <div v-else class="scale">
        <span v-if="geo">區塊顏色＝該區領先者（標示領先者與其得票率）；橘色虛線＝民調領先者與實際不同；滑鼠移上去可看全部候選人數字</span>
        <span v-else>方塊內 Treemap：面積＝各候選人的得票比例；方塊邊框色＝該區領先者；橘色虛線＝民調領先者與實際不同</span>
      </div>
      <div class="maps">
        <figure><figcaption>{{ DM.figPoll }}</figcaption><DistrictMap :cells="pollCells" :geo="geo" /></figure>
        <figure><figcaption>{{ DM.figActual }}</figcaption><DistrictMap :cells="actualCells" :geo="geo" /></figure>
      </div>
    </section>

    <section class="card">
      <h2>各行政區實際得票率</h2>
      <p class="sub">{{ DM.baseNote }}</p>
      <div class="legend"><span v-for="k in KEYS" :key="k"><i :style="{ background: CAND[k].color }"></i>{{ CAND[k].name }}</span></div>
      <StackedBars :rows="barRows" />
    </section>

    <section class="card scroll">
      <h2>{{ DM.tableTitle }}</h2>
      <table>
        <thead>
          <tr><th>{{ SRC.unitLabel }}</th><th>民調 n{{ SRC.approxN ? '（約）' : '' }}</th><th>±</th>
            <template v-for="k in KEYS" :key="k"><th>{{ CAND[k].short }} 民調</th><th>{{ CAND[k].short }} 實際</th><th>{{ CAND[k].short }} 差</th></template>
            <th>民調領先</th><th>實際領先</th></tr>
        </thead>
        <tbody>
          <tr v-for="d in rows" :key="d.name">
            <td>{{ d.name }}<small v-if="d.members" class="muted">（{{ d.members }}）</small></td><td>{{ d.n ?? '—' }}</td><td>{{ d.moe == null ? '—' : d.moe.toFixed(0) }}</td>
            <template v-for="k in KEYS" :key="k">
              <td>{{ d.pollShare[k].toFixed(1) }}%</td><td>{{ d.share[k].toFixed(1) }}%</td>
              <td :class="d.pollShare[k] - d.share[k] > 0 ? 'pos' : 'neg'">{{ f(d.pollShare[k] - d.share[k]) }}</td>
            </template>
            <td><span class="chip" :class="[d.pollLeader, { miss: d.mismatch }]" :data-tip="d.mismatch ? '民調領先者與實際不同' : null">{{ CAND[d.pollLeader].short }}</span></td>
            <td><span class="chip" :class="d.leader">{{ CAND[d.leader].short }}</span></td>
          </tr>
        </tbody>
      </table>
      <p class="note">單位：百分點（pp）。「民調領先」「實際領先」以候選人顏色的文字標示；民調領先者與實際不同時，文字外圍會加橘色虛線框。</p>
    </section>

    <!-- <section class="card"> -->
    <!--   <h2>備註</h2> -->
    <!--   <ul> -->
    <!--     <li v-for="(t, i) in notes" :key="i">{{ t }}</li> -->
    <!--     <li>{{ DM.sources }}</li> -->
    <!--   </ul> -->
    <!-- </section> -->
  </div>
</template>
