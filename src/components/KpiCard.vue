<script setup>
// 摘要卡片：滑鼠移入（或鍵盤聚焦）時顯示說明 tooltip
// tip = { title?, sub?, rows?: [{ color?, label, value, extra? }], notes?: [] }
defineProps({
  label: String, value: String, sub: String, valueClass: { type: String, default: '' },
  tip: { type: Object, default: null }
})
</script>

<template>
  <div class="kpi" :class="{ 'has-tip': tip }" :tabindex="tip ? 0 : null">
    <span>{{ label }}<em v-if="tip" class="kpi-i" aria-hidden="true">ⓘ</em></span>
    <b :class="valueClass">{{ value }}</b>
    <span>{{ sub }}</span>
    <div v-if="tip" class="kpi-tip" role="tooltip">
      <b v-if="tip.title">{{ tip.title }}</b>
      <div v-if="tip.sub" class="muted">{{ tip.sub }}</div>
      <table v-if="tip.rows && tip.rows.length">
        <tbody>
          <tr v-for="r in tip.rows" :key="r.label">
            <td><i v-if="r.color" :style="{ background: r.color }"></i>{{ r.label }}</td>
            <td class="v">{{ r.value }}</td>
            <td class="e">{{ r.extra }}</td>
          </tr>
        </tbody>
      </table>
      <div v-for="(n, i) in tip.notes" :key="i" class="n">{{ n }}</div>
    </div>
  </div>
</template>
