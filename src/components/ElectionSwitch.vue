<script setup>
// 頁面上方的選舉切換（與 header 右側的按鈕共用同一個狀態）
import { year, setYear, YEARS, ELECTIONS } from '../store/election'
</script>

<template>
  <div class="election-switch" role="tablist" aria-label="切換選舉年度">
    <button v-for="y in YEARS" :key="y" type="button" role="tab" :aria-selected="year === y" :class="{ on: year === y }" @click="setYear(y)">
      <b>{{ y }}</b><span>台北市長</span>
    </button>
  </div>
</template>
