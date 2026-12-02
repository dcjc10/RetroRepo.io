import { useState } from 'react'

import { Lightbox } from '@/components/media/Lightbox'

import type { SchematicFigure } from './figures'
import { SchematicFigure as SchematicFigureFrame } from './SchematicFigure'

type FiguresSectionProps = {
  figures: readonly SchematicFigure[]
}

/**
 * Schematic figure grid plus the shared figure viewer. No screenshots exist,
 * so the section is explicit about what these drawings are.
 */
export function FiguresSection({ figures }: FiguresSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <div className="min-w-0">
      <p className="mb-5 max-w-[72ch] text-micro text-muted">
        No screenshot captures are recorded for this project. The figures below
        are ASCII schematics, not photographs.
      </p>

      {figures.length === 0 ? (
        <p className="max-w-[72ch] text-small text-muted">
          No schematic figures are recorded for this project.
        </p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {figures.map((figure, index) => (
            <SchematicFigureFrame
              key={figure.id}
              figure={figure}
              index={index}
              onOpen={() => setOpenIndex(index)}
            />
          ))}
        </div>
      )}

      <Lightbox
        open={openIndex !== null}
        figures={figures}
        index={openIndex ?? 0}
        onClose={() => setOpenIndex(null)}
        onIndexChange={(next) => setOpenIndex(next)}
      />
    </div>
  )
}
