import * as polls from './polls'
import * as districts from './districts'
import * as voters from './voters'

const DISTRICT_SOURCES = [{
  key: 'tpof', label: '台灣民意基金會 11/5–7（12 行政區）',
  DISTRICTS: districts.DISTRICTS, UNITS: districts.UNITS, POLL_SRC: districts.POLL_SRC,
  DISTRICT_META: districts.DISTRICT_META, districtNotes: districts.districtNotes
}]

export default {
  DISTRICT_SOURCES,
  year: '2022', label: '2022 台北市長選舉',
  ...polls, ...districts, ...voters
}
