/** `isOpen` doğruyken Esc tuşuna basılınca `close` çağrılır. */
export function useEscapeKey(isOpen: () => boolean, close: () => void) {
  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen()) close()
  }
  onMounted(() => window.addEventListener('keydown', onKeydown))
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))
}
