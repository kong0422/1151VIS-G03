<script setup>
import { ref, computed } from 'vue'
import { mean } from 'd3'
import { election as E } from '../store/election'
import { buildRows, fmt, signClass } from '../utils/stats'
import BarChart from '../components/BarChart.vue'
import DotChart from '../components/DotChart.vue'
import KpiCard from '../components/KpiCard.vue'

const isDev = import.meta.env.DEV
const mode = ref('norm')
const KEYS = computed(() => E.value.KEYS)
const CAND = computed(() => E.value.CAND)
const META = computed(() => E.value.META)
const rows = computed(() => buildRows(mode.value))
const sorted = computed(() => [...rows.value].sort((a, b) => a.mae - b.mae))
const best = computed(() => sorted.value[0])
const worst = computed(() => sorted.value.at(-1))
const bias = computed(() => KEYS.value.map(k => ({ k, mean: mean(rows.value, r => r.err[k]) })))
const undecidedRange = computed(() => {
  const u = rows.value.map(r => r.undecided)
  return `${Math.min(...u).toFixed(0)}–${Math.max(...u).toFixed(0)}`
})

const modeText = computed(() => mode.value === 'norm' ? `排除未表態（${META.value.sumLabel}＝100%）` : '原始民調數字（含未表態）')
const firmTip = (r, why) => ({
  title: r.name, sub: `${why}｜口徑：${modeText.value}`,
  rows: [
    ...KEYS.value.map(k => ({ color: CAND.value[k].color, label: CAND.value[k].plain, value: `${r.v[k].toFixed(1)}%`, extra: `誤差 ${fmt(r.err[k])}` })),
    { label: 'MAE', value: `${r.mae.toFixed(2)} pp` }
  ],
  notes: ['MAE＝各候選人「民調−實際」誤差絕對值的平均；越小越準。']
})
const bestTip = computed(() => firmTip(best.value, '平均絕對誤差最小'))
const worstTip = computed(() => firmTip(worst.value, '平均絕對誤差最大'))
const biasTip = k => ({
  title: `${CAND.value[k].name}：各家誤差`, sub: `平均偏差＝各家（民調−實際）的平均｜口徑：${modeText.value}`,
  rows: sorted.value.map(r => ({ label: r.short, value: `${fmt(r.err[k])} pp`, extra: r.err[k] > 0 ? '高估' : '低估' })),
  notes: [`實際得票率 ${E.value.ACTUAL[k]}%；正值＝平均被高估、負值＝被低估`]
})
const actualText = computed(() => KEYS.value.map(k => `${CAND.value[k].short} ${E.value.ACTUAL[k]}%`).join('、'))
</script>

<template>
  <div>
    <h1>{{ META.title }}</h1>
    <p class="sub">{{ META.subtitle }}</p>

    <section class="card">
      <div class="kpis">
        <KpiCard label="最接近實際開票" :value="best.name" :sub="`MAE ${best.mae.toFixed(2)} pp`" :tip="bestTip" />
        <KpiCard label="落差最大" :value="worst.name" :sub="`MAE ${worst.mae.toFixed(2)} pp`" :tip="worstTip" />
        <KpiCard v-for="b in bias" :key="b.k" :label="`各家平均偏差：${CAND[b.k].name}`" :value="`${fmt(b.mean)} pp`"
          :value-class="signClass(b.mean)" :sub="b.mean > 0 ? '平均而言被高估' : '平均而言被低估'" :tip="biasTip(b.k)" />
      </div>
      <div class="toggle" role="group">
        <button :class="{ on: mode === 'norm' }" @click="mode = 'norm'">排除未表態（{{ META.sumLabel }}＝100%）</button>
        <button :class="{ on: mode === 'raw' }" @click="mode = 'raw'">原始民調數字</button>
      </div>
      <p class="note">
        實際得票率：{{ actualText }}（{{ META.actualNote }}）。
        民調含未表態者（約 {{ undecidedRange }}%），原始數字不宜直接與開票結果相減。
      </p>
    </section>

    <section class="card">
      <h2>預測得票率 − 實際得票率</h2>
      <p class="sub">依平均絕對誤差排序；正值＝高估、負值＝低估。</p>
      <div class="legend"><span v-for="k in KEYS" :key="k"><i :style="{ background: CAND[k].color }"></i>{{ CAND[k].name }}</span></div>
      <DotChart :rows="sorted" />
    </section>

    <section class="card">
      <h2>各家封關民調 vs 實際開票</h2>
      <p class="sub">最右側深框長條為實際開票結果。</p>
      <BarChart :rows="rows" />
    </section>

    <section class="card scroll">
      <h2>誤差排名</h2>
      <p class="sub">依平均絕對誤差（MAE）由小到大排序；目前口徑：{{ mode === 'norm' ? `排除未表態（${META.sumLabel}＝100%）` : '原始民調數字（含未表態）' }}。</p>
      <table>
        <thead>
          <tr>
            <th>排名</th><th>民調機構</th><th>訪問／公布日期</th>
            <template v-for="k in KEYS" :key="k"><th>{{ CAND[k].short }} 民調</th><th>{{ CAND[k].short }} 誤差</th></template>
            <th>MAE</th>
            <!-- <th>{{ META.marginLabel }}</th> -->
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in sorted" :key="r.name">
            <td>{{ i + 1 }}</td><td>{{ r.name }}</td><td>{{ r.field }}</td>
            <template v-for="k in KEYS" :key="k">
              <td>{{ r.v[k].toFixed(1) }}%</td>
              <td :class="signClass(r.err[k])">{{ fmt(r.err[k]) }}</td>
            </template>
            <td><b>{{ r.mae.toFixed(2) }}</b></td>
            <!-- <td :class="signClass(r.marginErr)">{{ fmt(r.marginErr) }}</td> -->
          </tr>
        </tbody>
      </table>
      <p class="note">依平均絕對誤差（MAE）由小到大排序；單位：百分點（pp）。</p>
      <!-- <p class="note">依平均絕對誤差（MAE）由小到大排序；單位：百分點（pp）。{{ META.marginLabel }}＝民調的蔣−陳差距，減去實際差距 {{ actualMargin.toFixed(2) }} pp。</p> -->
    </section>

    <!-- <section class="card"> -->
    <!--   <h2>備註</h2> -->
    <!--   <ul> -->
    <!--     <li v-for="(t, i) in E.POLL_NOTES" :key="i">{{ t }}</li> -->
    <!--   </ul> -->
    <!-- </section> -->
  </div>
</template>
