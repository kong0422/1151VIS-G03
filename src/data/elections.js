// 選舉資料註冊表：新增選舉時，建立 e20XX 資料夾（polls／districts／voters／index），在這裡登記即可
import e2022 from './e2022'
import e2026 from './e2026'

export const ELECTIONS = { '2022': e2022, '2026': e2026 }
export const YEARS = ['2022', '2026']
export const DEFAULT_YEAR = '2026'
