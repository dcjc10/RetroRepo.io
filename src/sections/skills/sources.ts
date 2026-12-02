import type { SkillSource } from '@/data/types'

type SourceMeta = {
  label: string
  tone: 'accent' | 'default' | 'muted'
  note: string
}

/**
 * One legend mapping shared by the section legend and each row tag. Thesis is
 * the only accent so the grid keeps a single signal colour per panel.
 */
export const skillSources = {
  capmatch: {
    label: 'thesis',
    tone: 'accent',
    note: 'used to build CapMatch',
  },
  portfolio: {
    label: 'this site',
    tone: 'default',
    note: 'used to build RetroRepo.io',
  },
  studying: {
    label: 'studying',
    tone: 'muted',
    note: 'learning, no project evidence yet',
  },
} as const satisfies Record<SkillSource, SourceMeta>

export const skillSourceOrder = ['capmatch', 'portfolio', 'studying'] as const
