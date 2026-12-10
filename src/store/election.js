import { ref, computed } from 'vue'
import { ELECTIONS, YEARS, DEFAULT_YEAR } from '../data/elections'

const KEY = 'vis-g03-year'
const load = () => {
  try { const y = localStorage.getItem(KEY); if (YEARS.includes(y)) return y } catch { /* 瀏覽器不允許儲存時用預設值 */ }
  return DEFAULT_YEAR
}

export const year = ref(load())
/** 目前選擇的選舉資料（KEYS、CAND、ACTUAL、POLLS、DISTRICTS、DIMS…） */
export const election = computed(() => ELECTIONS[year.value])
export const setYear = y => {
  if (!YEARS.includes(y)) return
  year.value = y
  try { localStorage.setItem(KEY, y) } catch { /* ignore */ }
}
export { YEARS, ELECTIONS }
