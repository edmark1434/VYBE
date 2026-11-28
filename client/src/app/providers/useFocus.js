import { useContext } from 'react'
import { FocusContext } from './focusContext.js'

export function useFocus() {
  const focus = useContext(FocusContext)
  if (!focus) {
    throw new Error('useFocus must be used within a FocusProvider.')
  }
  return focus
}
