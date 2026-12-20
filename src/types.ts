import type { ComponentType } from 'react'

export type SubjectId = 'cs' | 'math' | 'probability' | 'physics' | 'logic' | 'systems'

export type StyleId =
  | 'telemetry'
  | 'blueprint'
  | 'ceramic'
  | 'observatory'
  | 'pcb'
  | 'risograph'
  | 'paper'
  | 'gameshow'
  | 'petri'

export type LessonStep = 1 | 2 | 3

export type LessonMeta = {
  slug: string
  title: string
  subject: SubjectId
  style: StyleId
  blurb: string
  invitation: string
  challenge: string
  aha: string
  intuition: string
  formula: string
}

export type LessonPlayProps = {
  step: LessonStep
  solved: boolean
  onSolved: () => void
  resetToken: number
}

export type LessonView = ComponentType<LessonPlayProps>
