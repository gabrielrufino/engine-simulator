export function isFormElementFocused(): boolean {
  const active = document.activeElement
  return active !== null
    && (active.tagName === 'SELECT' || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')
}
