import type { StyleId, SubjectId } from '../types'

export const SUBJECTS: { id: SubjectId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'cs', label: 'CS' },
  { id: 'math', label: 'Math' },
  { id: 'probability', label: 'Probability' },
  { id: 'physics', label: 'Physics' },
  { id: 'logic', label: 'Logic' },
  { id: 'systems', label: 'Systems' },
]

export const SUBJECT_LABEL: Record<SubjectId, string> = {
  cs: 'Computer Science',
  math: 'Mathematics',
  probability: 'Probability',
  physics: 'Physics',
  logic: 'Logic',
  systems: 'Systems',
}

export const STYLES: { id: StyleId; label: string }[] = [
  { id: 'telemetry', label: 'Telemetry Dark' },
  { id: 'blueprint', label: 'Editorial Blueprint' },
  { id: 'ceramic', label: 'Warm Ceramic' },
  { id: 'observatory', label: 'Observatory' },
  { id: 'pcb', label: 'PCB Workbench' },
  { id: 'risograph', label: 'Risograph' },
  { id: 'paper', label: 'Paper & Ink' },
  { id: 'gameshow', label: 'Game Show' },
  { id: 'petri', label: 'Petri Lab' },
]

export const STYLE_LABEL: Record<StyleId, string> = Object.fromEntries(
  STYLES.map((style) => [style.id, style.label]),
) as Record<StyleId, string>
