import { lazy, type LazyExoticComponent } from 'react'
import type { LessonView } from '../types'

function load(factory: () => Promise<{ default: LessonView }>): LazyExoticComponent<LessonView> {
  return lazy(factory)
}

export const LESSON_VIEWS: Record<string, LazyExoticComponent<LessonView>> = {
  'hash-tables': load(() => import('./hash-tables')),
  pathfinding: load(() => import('./pathfinding')),
  'binary-search': load(() => import('./binary-search')),
  'fourier-epicycles': load(() => import('./fourier-epicycles')),
  'matrix-transforms': load(() => import('./matrix-transforms')),
  'derivatives-zoom': load(() => import('./derivatives-zoom')),
  'bayes-grid': load(() => import('./bayes-grid')),
  'monty-hall': load(() => import('./monty-hall')),
  'central-limit': load(() => import('./central-limit')),
  'orbital-mechanics': load(() => import('./orbital-mechanics')),
  'wave-interference': load(() => import('./wave-interference')),
  'pendulum-phase': load(() => import('./pendulum-phase')),
  'logic-gates': load(() => import('./logic-gates')),
  'venn-sets': load(() => import('./venn-sets')),
  'knights-knaves': load(() => import('./knights-knaves')),
  'pid-controller': load(() => import('./pid-controller')),
  'queueing-theory': load(() => import('./queueing-theory')),
  'sir-epidemic': load(() => import('./sir-epidemic')),
}
