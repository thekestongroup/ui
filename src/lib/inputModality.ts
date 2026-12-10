/**
 * Whether the last thing the person did was with a mouse, pen or finger
 * rather than the keyboard. Used to keep the focus ring off a button we
 * focus ourselves after a click: Chrome works that out on its own, but
 * Safari doesn't focus buttons on click, so focus is still in e.g. a text
 * field and the ring shows anyway.
 */
let pointer = false
let listening = false

let keyboard = false

export function lastInputWasPointer(): boolean {
  listen()
  return pointer
}

/**
 * Whether the last thing the person did was press a key. Until they've done
 * anything (e.g. a dialog that opens on its own, like a prompt), it's false:
 * the focus ring is for people moving around with the keyboard.
 */
export function lastInputWasKeyboard(): boolean {
  listen()
  return keyboard
}

function listen() {
  if (listening || typeof document === 'undefined') return
  listening = true
  document.addEventListener('pointerdown', () => ((pointer = true), (keyboard = false)), true)
  document.addEventListener('keydown', () => ((pointer = false), (keyboard = true)), true)
}

/** Start listening early, so the first click is seen. */
export function watchInputModality(): void {
  lastInputWasPointer()
}
