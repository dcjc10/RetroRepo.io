import { RotateCcw, SkipForward } from 'lucide-react'

import { MonoButton } from '@/components/ui'

type TerminalActionsProps = {
  isTyping: boolean
  onSkip: () => void
  onReplay: () => void
}

/**
 * Terminal header controls. Labels collapse to the icon on narrow screens so
 * the window title keeps its room; the height stays at the 40px touch target.
 */
export function TerminalActions({
  isTyping,
  onSkip,
  onReplay,
}: TerminalActionsProps) {
  return (
    <>
      {isTyping ? (
        <MonoButton
          size="md"
          onClick={onSkip}
          icon={<SkipForward size={16} aria-hidden="true" />}
        >
          <span className="sr-only sm:not-sr-only">skip</span>
        </MonoButton>
      ) : null}

      <MonoButton
        size="md"
        onClick={onReplay}
        icon={<RotateCcw size={16} aria-hidden="true" />}
      >
        <span className="sr-only sm:not-sr-only">replay</span>
      </MonoButton>
    </>
  )
}
