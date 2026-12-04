/**
 * Whether the last thing the person did was with a mouse, pen or finger
 * rather than the keyboard. Used to keep the focus ring off a button we
 * focus ourselves after a click: Chrome works that out on its own, but
 * Safari doesn't focus buttons on click, so focus is still in e.g. a text
 * field and the ring shows anyway.
 */
let pointer = false
let listening = false

export function lastInputWasPointer(): boolean {
  if (!listening && typeof document !== 'undefined') {
    listening = true
    document.addEventListener('pointerdown', () => (pointer = true), true)
    document.addEventListener('keydown', () => (pointer = false), true)
  }
  return pointer
}

/** Start listening early, so the first click is seen. */
export function watchInputModality(): void {
  lastInputWasPointer()
}
