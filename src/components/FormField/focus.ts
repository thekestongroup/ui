/**
 * Mouse pointerdown inside FormField calls preventDefault() so focusing the inner
 * input from surrounding padding or decorative icons doesn't trigger a blur/focus
 * flicker. Touch/pen browsers need default pointer handling so virtual keyboards
 * open when tapping icons or field padding.
 */
export function shouldPreventPointerDefault(pointerType: string): boolean {
  return pointerType === 'mouse'
}
