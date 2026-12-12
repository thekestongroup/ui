/**
 * Whether an interact-outside event (from Reka's dialogs, drawers and
 * popovers) came from the toasts. They sit above everything, and stay
 * pressable while a modal layer is open, e.g. "A new version is ready:
 * Switch" over a drawer. Pressing one isn't pressing outside the layer, so
 * it doesn't close it.
 */
export function fromToasts(event: Event): boolean {
  const original = (event as CustomEvent<{ originalEvent?: Event }>).detail?.originalEvent
  const target = (original?.target ?? event.target) as Element | null
  return !!target?.closest?.('[data-keston-toasts]')
}
