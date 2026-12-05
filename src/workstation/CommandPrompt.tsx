import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

type CommandPromptProps = {
  history: readonly string[]
  /** Increments when the field should drop its text without taking focus. */
  promptEpoch: number
  onRun: (command: string) => void
  onClearLog: () => void
  /** False while a dossier owns focus; disables the page-wide typing shortcut. */
  enabled: boolean
}

/**
 * Real single-line prompt. Typing anywhere on the page (when no overlay is
 * open) focuses it and appends the character. No autofocus on load.
 *
 * The field is keyed on the prompt epoch: a reset or a deck hotkey remounts it,
 * which drops a half-typed value, the recall cursor and the draft without
 * focusing the input and without an effect that writes state.
 */
export function CommandPrompt(props: CommandPromptProps) {
  return <PromptField key={props.promptEpoch} {...props} />
}

function PromptField({
  history,
  onRun,
  onClearLog,
  enabled,
}: Omit<CommandPromptProps, 'promptEpoch'>) {
  const inputRef = useRef<HTMLInputElement>(null)
  const historyIndex = useRef<number | null>(null)
  const draft = useRef('')

  const [value, setValue] = useState('')

  const resetHistory = () => {
    historyIndex.current = null
    draft.current = ''
  }

  useEffect(() => {
    if (!enabled) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.boot === 'running') {
        return
      }

      if (event.defaultPrevented || event.isComposing) {
        return
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }

      if (event.key.length !== 1) {
        return
      }

      const target = event.target

      if (target instanceof Element) {
        const tag = target.tagName.toLowerCase()

        if (
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          tag === 'button' ||
          tag === 'a'
        ) {
          return
        }

        if (target instanceof HTMLElement && target.isContentEditable) {
          return
        }
      }

      if (target === inputRef.current) {
        return
      }

      event.preventDefault()
      const input = inputRef.current

      if (input) {
        input.focus()
        const end = input.value.length
        input.setSelectionRange(end, end)
      }

      setValue((current) => current + event.key)
      historyIndex.current = null
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.boot === 'running') {
        return
      }

      if (!event.ctrlKey || event.metaKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== 'l') {
        return
      }

      event.preventDefault()
      onClearLog()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [enabled, onClearLog])

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      onRun(value)
      setValue('')
      resetHistory()
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setValue('')
      resetHistory()
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()

      if (history.length === 0) {
        return
      }

      if (historyIndex.current === null) {
        draft.current = value
        historyIndex.current = history.length - 1
      } else {
        historyIndex.current = Math.max(0, historyIndex.current - 1)
      }

      setValue(history[historyIndex.current] ?? '')
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()

      if (historyIndex.current === null) {
        return
      }

      const next = historyIndex.current + 1

      if (next >= history.length) {
        historyIndex.current = null
        setValue(draft.current)
        return
      }

      historyIndex.current = next
      setValue(history[next] ?? '')
    }
  }

  return (
    <div className="ws-prompt">
      <span className="ws-prompt-symbol" aria-hidden="true">
        ❯
      </span>

      <input
        ref={inputRef}
        type="text"
        className="ws-prompt-input"
        data-testid="prompt-input"
        aria-label="Terminal command"
        placeholder="type a command…"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          historyIndex.current = null
        }}
        onKeyDown={handleKeyDown}
      />

      <span className="ws-prompt-hint" aria-hidden="true">
        ↑ history&nbsp;&nbsp;ctrl+L clear
      </span>
    </div>
  )
}
