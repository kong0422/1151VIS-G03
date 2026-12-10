import { mean } from 'd3'
import { election } from '../store/election'

export const fmt = v => { const t = v.toFixed(2); return (v > 0 && +t !== 0 ? '+' : '') + (+t === 0 ? '0.00' : t) }
export const signClass = v => (v > 0 ? 'pos' : 'neg')
export const actualMargin = () => { const { ACTUAL, MARGIN } = election.value; return ACTUAL[MARGIN[0]] - ACTUAL[MARGIN[1]] }

/** mode: 'norm'（排除未表態，候選人合計 100%）｜'raw'（原始數字） */
export function buildRows(mode) {
  const { KEYS, ACTUAL, POLLS, MARGIN } = election.value
  const am = ACTUAL[MARGIN[0]] - ACTUAL[MARGIN[1]]
  return POLLS.map(p => {
    const sum = KEYS.reduce((s, k) => s + p[k], 0)
    const v = {}, err = {}
    KEYS.forEach(k => {
      v[k] = mode === 'norm' ? (p[k] / sum) * 100 : p[k]
      err[k] = v[k] - ACTUAL[k]
    })
    return {
      ...p, v, err,
      mae: mean(KEYS, k => Math.abs(err[k])),
      marginErr: v[MARGIN[0]] - v[MARGIN[1]] - am,
      undecided: 100 - sum
    }
  })
}
