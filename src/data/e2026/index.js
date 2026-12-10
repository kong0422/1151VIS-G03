import * as polls from './polls'
import * as districts from './districts'
import * as voters from './voters'

export default {
  year: '2026', label: '2026 台北市長選舉',
  ...polls, ...districts, ...voters
}
