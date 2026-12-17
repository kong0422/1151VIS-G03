<script setup>
import { ref, computed, watch } from 'vue'
import { election as E } from '../store/election'
import Stacked100 from '../components/Stacked100.vue'
import Heatmap from '../components/Heatmap.vue'
import SwingBars from '../components/SwingBars.vue'
import TrendLines from '../components/TrendLines.vue'
import KpiCard from '../components/KpiCard.vue'

const isDev = import.meta.env.DEV
const title = '選民結構交叉分析與「潛在動搖票」定位'
const DIMS = computed(() => E.value.DIMS)
const dimKey = ref('age')
watch(() => E.value, () => { if (!DIMS.value.some(d => d.key === dimKey.value)) dimKey.value = 'age' })
const dim = computed(() => DIMS.value.find(d => d.key === dimKey.value) || DIMS.value[0])
const PARTY_OTHER = computed(() => E.value.PARTY_OTHER)
const swingRows = computed(() => {
  const { swing } = E.value
  const rows = dim.value.rows.map(r => ({ label: r.label, n: r.n, und: r.pct.und, contrib: swing(r), detail: null }))
  // 政黨傾向：把樣本過少的分類歸併為「其它政黨支持者」，各類明細放在 tooltip（僅 2022 有）
  if (dim.value.key === 'party' && PARTY_OTHER.value) {
    const P = PARTY_OTHER.value
    rows.push({
      label: P.label, n: P.n, und: P.pct.und, contrib: swing(P),
      detail: P.parts.map(p => ({ label: p.label, n: p.n, und: p.pct.und, contrib: swing(p) }))
    })
  }
  return rows
})
const heatGroups = computed(() => DIMS.value.map(d => ({ label: d.label, rows: d.rows })))
const kpis = computed(() => E.value.voterKpis())
const notes = computed(() => E.value.voterNotes())
</script>

<template>
  <div>
    <h1>{{ title }}</h1>
    <p class="sub">{{ E.VOTER_META.sub }}</p>

    <section class="card">
      <div class="kpis">
        <KpiCard v-for="k in kpis" :key="k.label" :label="k.label" :value="k.value" :sub="k.sub" :tip="k.tip" />
      </div>
    </section>

    <section class="card">
      <h2>各族群的支持比例結構</h2>
      <div class="tabs"><button v-for="d in DIMS" :key="d.key" :class="{ on: dim.key === d.key }" @click="dimKey = d.key">{{ d.label }}</button></div>
      <Stacked100 :rows="dim.rows" />
    </section>

    <section class="card">
      <h2>潛在動搖票定位：誰貢獻了最多的未表態者？</h2>
      <p class="sub">目前分類：{{ dim.label }}（可用上方「百分比堆疊長條圖」的分頁切換）。長度＝佔全體未表態者的比例；滑鼠移到長條上可看明細。<span v-if="dim.key === 'party' && PARTY_OTHER">「其它政黨支持者」包含台灣基進、親民黨、其他政黨，以及政黨傾向回答「不知道」者（共 {{ PARTY_OTHER.n }} 人，各類樣本都不到 25 人）。</span></p>
      <SwingBars :rows="swingRows" />
    </section>

    <section class="card">
      <h2>族群 × 候選人支持度</h2>
      <p class="sub">顏色越深＝比例越高；＊＝樣本數少於 50。</p>
      <Heatmap :groups="heatGroups" />
    </section>

    <!-- <section class="card"> -->
    <!--   <h2>{{ E.VOTER_META.trendTitle }}</h2> -->
    <!--   <p class="sub">{{ E.TREND_NOTE }}</p> -->
    <!--   <TrendLines /> -->
    <!-- </section> -->
    <!--  -->
    <!-- <section class="card"> -->
    <!--   <h2>備註</h2> -->
    <!--   <ul> -->
    <!--     <li v-for="(t, i) in notes" :key="i" v-html="t"></li> -->
    <!--   </ul> -->
    <!-- </section> -->
  </div>
</template>
