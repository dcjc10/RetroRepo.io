import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type ScreenReaderTextProps = {
  children: ReactNode
  className?: string
}

/** Visually hidden but screen-reader accessible text. */
export function ScreenReaderText({
  children,
  className,
}: ScreenReaderTextProps) {
  return <span className={cn('sr-only', className)}>{children}</span>
}
