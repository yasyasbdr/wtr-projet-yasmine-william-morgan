/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'session.store': {
    methods: ["POST"],
    pattern: '/api/session',
    tokens: [[0,"api"],[0,"session"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'session.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/session',
    tokens: [[0,"api"],[0,"session"]],
    types: placeholder as Registry['session.show']['types'],
  },
  'session.destroy': {
    methods: ["DELETE"],
    pattern: '/api/session',
    tokens: [[0,"api"],[0,"session"]],
    types: placeholder as Registry['session.destroy']['types'],
  },
  'events.stream': {
    methods: ["GET","HEAD"],
    pattern: '/api/events',
    tokens: [[0,"api"],[0,"events"]],
    types: placeholder as Registry['events.stream']['types'],
  },
  'news.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/news',
    tokens: [[0,"api"],[0,"news"]],
    types: placeholder as Registry['news.index']['types'],
  },
  'news.store': {
    methods: ["POST"],
    pattern: '/api/news',
    tokens: [[0,"api"],[0,"news"]],
    types: placeholder as Registry['news.store']['types'],
  },
  'dashboard.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/dashboard',
    tokens: [[0,"api"],[0,"dashboard"]],
    types: placeholder as Registry['dashboard.show']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
