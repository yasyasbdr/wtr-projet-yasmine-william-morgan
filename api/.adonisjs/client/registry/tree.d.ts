/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  session: {
    store: typeof routes['session.store']
    show: typeof routes['session.show']
    destroy: typeof routes['session.destroy']
  }
  events: {
    stream: typeof routes['events.stream']
  }
  news: {
    index: typeof routes['news.index']
    store: typeof routes['news.store']
  }
  dashboard: {
    show: typeof routes['dashboard.show']
  }
}
